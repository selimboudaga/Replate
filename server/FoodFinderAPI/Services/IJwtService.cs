using FoodFinderAPI.Models;

namespace FoodFinderAPI.Services
{
    public interface IJwtService
    {
        string GenerateToken(User user);
    }
}
