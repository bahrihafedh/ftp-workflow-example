namespace B2BMarketplace.API.DTOs;

public class AddToCartDto
{
    public int ProductId { get; set; }
    public int Quantity { get; set; }
}

public class UpdateCartItemDto
{
    public int Quantity { get; set; }
}

public class CartDto
{
    public int Id { get; set; }
    public List<CartItemDetailDto> Items { get; set; } = new();
    public decimal TotalAmount { get; set; }
}

public class CartItemDetailDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string ProductImage { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Quantity { get; set; }
    public int MinimumOrderQuantity { get; set; }
    public decimal Subtotal { get; set; }
}
