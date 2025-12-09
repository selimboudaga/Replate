using System;
using System.Collections.Generic;

namespace FoodFinderAPI.Models;

public partial class SavedPost
{
    public uint Id { get; set; }

    public uint UserId { get; set; }

    public uint FoodPostId { get; set; }

    public DateTime SavedAt { get; set; }

    public virtual FoodPost FoodPost { get; set; } = null!;

    public virtual User User { get; set; } = null!;
}
