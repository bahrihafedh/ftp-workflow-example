using Microsoft.EntityFrameworkCore;
using B2BMarketplace.API.DTOs;
using B2BMarketplace.Core.Entities;
using B2BMarketplace.Infrastructure.Data;

namespace B2BMarketplace.API.Services;

public class CartService : ICartService
{
    private readonly ApplicationDbContext _context;

    public CartService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<CartDto> GetCartAsync(int userId)
    {
        var cart = await GetOrCreateCartAsync(userId);
        return MapToCartDto(cart);
    }

    public async Task<CartDto> AddToCartAsync(int userId, AddToCartDto addToCartDto)
    {
        var cart = await GetOrCreateCartAsync(userId);

        var existingItem = cart.CartItems.FirstOrDefault(ci => ci.ProductId == addToCartDto.ProductId);

        if (existingItem != null)
        {
            existingItem.Quantity += addToCartDto.Quantity;
        }
        else
        {
            var product = await _context.Products.FindAsync(addToCartDto.ProductId);
            if (product == null)
                throw new Exception("Product not found");

            cart.CartItems.Add(new CartItem
            {
                ProductId = addToCartDto.ProductId,
                Quantity = addToCartDto.Quantity,
                ShoppingCartId = cart.Id
            });
        }

        cart.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return await GetCartAsync(userId);
    }

    public async Task<CartDto> UpdateCartItemAsync(int userId, int cartItemId, UpdateCartItemDto updateDto)
    {
        var cart = await GetOrCreateCartAsync(userId);
        var cartItem = cart.CartItems.FirstOrDefault(ci => ci.Id == cartItemId);

        if (cartItem == null)
            throw new Exception("Cart item not found");

        cartItem.Quantity = updateDto.Quantity;
        cart.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetCartAsync(userId);
    }

    public async Task<CartDto> RemoveFromCartAsync(int userId, int cartItemId)
    {
        var cart = await GetOrCreateCartAsync(userId);
        var cartItem = cart.CartItems.FirstOrDefault(ci => ci.Id == cartItemId);

        if (cartItem == null)
            throw new Exception("Cart item not found");

        _context.CartItems.Remove(cartItem);
        cart.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetCartAsync(userId);
    }

    public async Task ClearCartAsync(int userId)
    {
        var cart = await GetOrCreateCartAsync(userId);
        _context.CartItems.RemoveRange(cart.CartItems);
        await _context.SaveChangesAsync();
    }

    private async Task<ShoppingCart> GetOrCreateCartAsync(int userId)
    {
        var cart = await _context.ShoppingCarts
            .Include(c => c.CartItems)
                .ThenInclude(ci => ci.Product)
                    .ThenInclude(p => p.Company)
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (cart == null)
        {
            cart = new ShoppingCart
            {
                UserId = userId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            _context.ShoppingCarts.Add(cart);
            await _context.SaveChangesAsync();
        }

        return cart;
    }

    private CartDto MapToCartDto(ShoppingCart cart)
    {
        var items = cart.CartItems.Select(ci => new CartItemDetailDto
        {
            Id = ci.Id,
            ProductId = ci.ProductId,
            ProductName = ci.Product.Name,
            ProductImage = ci.Product.ImageUrl,
            Price = ci.Product.Price,
            Quantity = ci.Quantity,
            MinimumOrderQuantity = ci.Product.MinimumOrderQuantity,
            Subtotal = ci.Product.Price * ci.Quantity
        }).ToList();

        return new CartDto
        {
            Id = cart.Id,
            Items = items,
            TotalAmount = items.Sum(i => i.Subtotal)
        };
    }
}
