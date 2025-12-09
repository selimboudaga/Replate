namespace FoodFinderAPI.Dtos
{
    public class UpdateUserDto
    {
        public string? Email { get; set; }
        public string? PasswordHash { get; set; }
        public string? Name { get; set; }
        public string? Phone { get; set; }
        public string? City { get; set; }
    }
}
