namespace FoodFinderAPI.Dtos
{
    public class UpdateFoodPostDto
    {
        public string? Title { get; set; }
        public string? Description { get; set; }
        public uint? FoodTypeId { get; set; }
        public decimal? Price { get; set; }
        public string[]? ImageUrl { get; set; } 
        public bool? IsAvailable { get; set; }
        public DateTime? ExpiryTime { get; set; }
        public string? PickupLocation { get; set; }
        public uint Quantity { get; set; }
    }
}
