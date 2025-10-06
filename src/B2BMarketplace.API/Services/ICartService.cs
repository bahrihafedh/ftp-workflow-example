using B2BMarketplace.API.DTOs;

namespace B2BMarketplace.API.Services;

public interface ICartService
{
    Task<CartDto> GetCartAsync(int userId);
    Task<CartDto> AddToCartAsync(int userId, AddToCartDto addToCartDto);
    Task<CartDto> UpdateCartItemAsync(int userId, int cartItemId, UpdateCartItemDto updateDto);
    Task<CartDto> RemoveFromCartAsync(int userId, int cartItemId);
    Task ClearCartAsync(int userId);
}
