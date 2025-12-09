using System;
using System.Collections.Generic;

namespace FoodFinderAPI.Models;

public partial class User
{
    public uint Id { get; set; }

    public string Email { get; set; } = null!;

    public string PasswordHash { get; set; } = null!;

    public uint RoleId { get; set; }

    public string? Name { get; set; }

    public string? Phone { get; set; }

    public string? City { get; set; }

    public string? Role { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual ICollection<FoodPost> FoodPosts { get; set; } = new List<FoodPost>();

    public virtual ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();

    public virtual ICollection<SavedPost> SavedPosts { get; set; } = new List<SavedPost>();
}
