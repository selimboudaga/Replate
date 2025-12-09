namespace FoodFinderAPI.Dtos
{
    public class UserDto
    {
        public uint Id { get; set; }
        public string Email { get; set; } = null!;
        public string? PasswordHash { get; set; }
        public string? Name { get; set; }
        public string? Phone { get; set; }
        public string? City { get; set; }
        public string? Role { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
