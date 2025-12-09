public class ReservationDto
{
    public uint Id { get; set; }
    public uint FoodPostId { get; set; }
    public uint UserId { get; set; }

    public string Status { get; set; } = null!;
    public string? Description { get; set; }

    public DateTime ReservedAt { get; set; }
    public DateTime? PickedUpAt { get; set; }
    public string PickupCode { get; set; } = null!;

    public uint QuantityReserved { get; set; }

    // Food Post Info
    public string? FoodPostTitle { get; set; }
    public decimal? FoodPostPrice { get; set; }
    public string[] FoodPostImages { get; set; } = Array.Empty<string>();
    public string? FoodTypeName { get; set; } // ⭐ NEW

    // Provider Info
    public string? ProviderName { get; set; }
    public string? ProviderPhone { get; set; }

    // Customer Info
    public string? CustomerName { get; set; }
    public string? CustomerPhone { get; set; }
}