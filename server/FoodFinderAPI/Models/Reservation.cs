using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

namespace FoodFinderAPI.Models;

public partial class Reservation
{
    public uint Id { get; set; }

    public uint FoodPostId { get; set; }

    public uint UserId { get; set; }

    public string Status { get; set; } = null!;

    public string? Description { get; set; }  


    public DateTime ReservedAt { get; set; }

    public DateTime? PickedUpAt { get; set; }

    public string PickupCode { get; set; } = null!;
    
    [Column("quantity_reserved")]
    public uint QuantityReserved { get; set; }

    public virtual FoodPost FoodPost { get; set; } = null!;

    public virtual User User { get; set; } = null!;
}
