
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OData.Query;
using RL.Data;
using RL.Data.DataModels;
using RL.Backend.Commands;
using MediatR;

namespace RL.Backend.Controllers;

[ApiController]
[Route("[controller]")]
public class PlanProcedureController : ControllerBase
{
    private readonly ILogger<PlanProcedureController> _logger;
    private readonly RLContext _context;
    private readonly IMediator _mediator;

    public PlanProcedureController(ILogger<PlanProcedureController> logger, RLContext context, IMediator mediator)
    {
        _logger = logger;
        _context = context ?? throw new ArgumentNullException(nameof(context));
        _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
    }

    [HttpGet]
    [EnableQuery]
    public IEnumerable<PlanProcedure> Get()
    {
        return _context.PlanProcedures;
    }

    [HttpGet("assigned-users")]
    public IActionResult GetAssignedUsers([FromQuery] int planId, [FromQuery] int procedureId)
    {
        var assignedUsers = _context.AssignedUsers
            .Where(x => x.PlanId == planId && x.ProcedureId == procedureId)
            .Select(x => new {
                x.Id,
                x.PlanId,
                x.ProcedureId,
                x.UserId,
                User = new {
                    x.User.UserId,
                    x.User.Name
                }
            })
            .ToList();
        return Ok(assignedUsers);
    }
    
    [HttpPost("assign-users")]
    public async Task<IActionResult> AssignUsersToPlanProcedure([FromBody] AssignUsersToPlanProcedureCommand command)
    {
        var result = await _mediator.Send(command);
        if (result)
            return Ok();
        return BadRequest();
    }
}
