namespace FoodFinderAPI.Dtos
{
    public class FoodPostDto
    {
        public uint Id { get; set; }
        public string Title { get; set; } = null!;
        public string? Description { get; set; }
        public uint FoodTypeId { get; set; }
        public string? FoodTypeName { get; set; } 

        public decimal Price { get; set; }
        public string[]? ImageUrl { get; set; } 
        public bool? IsAvailable { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime ExpiryTime { get; set; }
        public string? PickupLocation { get; set; }
        public uint ProviderId { get; set; }
        public string? ProviderName { get; set; }
        public string? ProviderPhone { get; set; }
        public uint Quantity { get; set; }
        public uint QuantityReserved { get; set; }
    }
}
