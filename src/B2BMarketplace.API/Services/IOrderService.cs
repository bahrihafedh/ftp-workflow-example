using B2BMarketplace.API.DTOs;

namespace B2BMarketplace.API.Services;

public interface IOrderService
{
    Task<OrderDto> CreateOrderAsync(CreateOrderDto createDto, int userId);
    Task<OrderDto> GetOrderByIdAsync(int id, int userId);
    Task<List<OrderDto>> GetUserOrdersAsync(int userId);
    Task<List<OrderDto>> GetSupplierOrdersAsync(int companyId);
}
