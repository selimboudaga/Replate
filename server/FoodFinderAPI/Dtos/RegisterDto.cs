namespace FoodFinderAPI.Dtos
{
    public class RegisterDto
    {
        public string Email { get; set; } = null!;
        
        public string FullName { get; set; } = null!;
        public string Password1 { get; set; } = null!;
        public string Password2 { get; set; } = null!;


    }
}
