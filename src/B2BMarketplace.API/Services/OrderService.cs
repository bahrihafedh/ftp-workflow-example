using Microsoft.EntityFrameworkCore;
using B2BMarketplace.API.DTOs;
using B2BMarketplace.Core.Entities;
using B2BMarketplace.Infrastructure.Data;

namespace B2BMarketplace.API.Services;

public class OrderService : IOrderService
{
    private readonly ApplicationDbContext _context;

    public OrderService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<OrderDto> CreateOrderAsync(CreateOrderDto createDto, int userId)
    {
        // Group items by supplier
        var productIds = createDto.Items.Select(i => i.ProductId).ToList();
        var products = await _context.Products
            .Include(p => p.Company)
            .Where(p => productIds.Contains(p.Id))
            .ToListAsync();

        // For simplicity, create one order per supplier
        var itemsBySupplier = createDto.Items
            .Join(products, i => i.ProductId, p => p.Id, (item, product) => new { item, product })
            .GroupBy(x => x.product.CompanyId);

        Order? firstOrder = null;

        foreach (var supplierGroup in itemsBySupplier)
        {
            var order = new Order
            {
                OrderNumber = GenerateOrderNumber(),
                OrderDate = DateTime.UtcNow,
                Status = OrderStatus.Pending,
                ShippingAddress = createDto.ShippingAddress,
                BillingAddress = createDto.BillingAddress,
                Notes = createDto.Notes,
                BuyerId = userId,
                SupplierId = supplierGroup.Key,
                ShippingCost = 0,
                TaxAmount = 0
            };

            foreach (var item in supplierGroup)
            {
                var orderItem = new OrderItem
                {
                    ProductId = item.product.Id,
                    Quantity = item.item.Quantity,
                    UnitPrice = item.product.Price,
                    TotalPrice = item.product.Price * item.item.Quantity
                };
                order.OrderItems.Add(orderItem);
            }

            order.TotalAmount = order.OrderItems.Sum(i => i.TotalPrice);

            _context.Orders.Add(order);
            
            if (firstOrder == null)
                firstOrder = order;
        }

        await _context.SaveChangesAsync();

        return await GetOrderByIdAsync(firstOrder!.Id, userId);
    }

    public async Task<OrderDto> GetOrderByIdAsync(int id, int userId)
    {
        var order = await _context.Orders
            .Include(o => o.Supplier)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .FirstOrDefaultAsync(o => o.Id == id && o.BuyerId == userId);

        if (order == null)
            throw new Exception("Order not found");

        return MapToOrderDto(order);
    }

    public async Task<List<OrderDto>> GetUserOrdersAsync(int userId)
    {
        var orders = await _context.Orders
            .Include(o => o.Supplier)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Where(o => o.BuyerId == userId)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();

        return orders.Select(MapToOrderDto).ToList();
    }

    public async Task<List<OrderDto>> GetSupplierOrdersAsync(int companyId)
    {
        var orders = await _context.Orders
            .Include(o => o.Supplier)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Where(o => o.SupplierId == companyId)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();

        return orders.Select(MapToOrderDto).ToList();
    }

    private string GenerateOrderNumber()
    {
        return $"ORD-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..8].ToUpper()}";
    }

    private OrderDto MapToOrderDto(Order order)
    {
        return new OrderDto
        {
            Id = order.Id,
            OrderNumber = order.OrderNumber,
            OrderDate = order.OrderDate,
            Status = order.Status.ToString(),
            TotalAmount = order.TotalAmount,
            ShippingCost = order.ShippingCost,
            TaxAmount = order.TaxAmount,
            ShippingAddress = order.ShippingAddress,
            Supplier = new CompanyDto
            {
                Id = order.Supplier.Id,
                Name = order.Supplier.Name,
                Description = order.Supplier.Description,
                LogoUrl = order.Supplier.LogoUrl,
                IsVerified = order.Supplier.IsVerified
            },
            Items = order.OrderItems.Select(oi => new OrderItemDetailDto
            {
                ProductId = oi.ProductId,
                ProductName = oi.Product.Name,
                ProductImage = oi.Product.ImageUrl,
                Quantity = oi.Quantity,
                UnitPrice = oi.UnitPrice,
                TotalPrice = oi.TotalPrice
            }).ToList()
        };
    }
}
