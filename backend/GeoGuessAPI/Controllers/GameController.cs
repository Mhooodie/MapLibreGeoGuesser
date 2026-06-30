using Microsoft.AspNetCore.Mvc;

namespace GeoGuessAPI.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class GameController : ControllerBase
    {
        private readonly Random _rand = new();

        [HttpGet("random-location")]
        public IActionResult GetRandomLocation()
        {
            double lat = _rand.NextDouble() * 180 - 90;
            double lng = _rand.NextDouble() * 360 - 180;

            return Ok(new { lat, lng });
        }
    }
}