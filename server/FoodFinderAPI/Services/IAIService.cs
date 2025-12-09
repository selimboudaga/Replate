namespace FoodFinderAPI.Services
{
    public interface IAIService
    {
        Task<string> ProcessUserQuery(string userMessage, uint userId);
    }
}
