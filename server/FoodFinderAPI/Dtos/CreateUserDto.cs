namespace FoodFinderAPI.Dtos
{
    public class CreateUserDto
{
    public string Email { get; set; } = null!;
    public string PasswordHash { get; set; } = null!;
    public string? Name { get; set; }
    public string? Phone { get; set; }
    public string? City { get; set; }
}
}
