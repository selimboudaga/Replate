using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

namespace FoodFinderAPI.Models;

public partial class FoodPost
{
    public uint Id { get; set; }

    public string Title { get; set; } = null!;

    public string? Description { get; set; }

    public uint FoodTypeId { get; set; }

    public decimal Price { get; set; }

    public string[]? ImageUrl { get; set; } = Array.Empty<string>();

    public bool? IsAvailable { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime ExpiryTime { get; set; }

    public string? PickupLocation { get; set; }

    public uint ProviderId { get; set; }

    [Column("quantity")]

    public uint Quantity { get; set; }

    [Column("quantity_reserved")]
    public uint QuantityReserved { get; set; } = 0;

    public virtual FoodType FoodType { get; set; } = null!;

    public virtual User Provider { get; set; } = null!;

    public virtual ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();

    public virtual ICollection<SavedPost> SavedPosts { get; set; } = new List<SavedPost>();
}
