using System;
using System.Collections.Generic;

namespace FoodFinderAPI.Models;

public partial class FoodType
{
    public uint Id { get; set; }

    public string Name { get; set; } = null!;

    public virtual ICollection<FoodPost> FoodPosts { get; set; } = new List<FoodPost>();
}
