using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OData.Query;
using Microsoft.EntityFrameworkCore;
using RL.Backend.Commands;
using RL.Backend.Commands.Handlers.Plans;
using RL.Backend.Models;
using RL.Data;
using RL.Data.DataModels;

namespace RL.Backend.Controllers;

[ApiController]
[Route("[controller]")]
public class PlanController : ControllerBase
{
    private readonly ILogger<PlanController> _logger;
    private readonly RLContext _context;
    private readonly IMediator _mediator;

    public PlanController(ILogger<PlanController> logger, RLContext context, IMediator mediator)
    {
        _logger = logger;
        _context = context ?? throw new ArgumentNullException(nameof(context));
        _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
    }

    [HttpGet]
    [EnableQuery]
    public IEnumerable<Plan> Get()
    {
        // Return plans including procedures and assignments so frontend can read them
        return _context.Plans
            .Include(p => p.PlanProcedures)
                .ThenInclude(pp => pp.Procedure)
            .Include(p => p.ProcedureAssignments)
            .AsNoTracking()
            .AsEnumerable();
    }

    [HttpPost("AssignUser")]
    public async Task<IActionResult> AssignUser([FromBody] AssignUserDto dto, CancellationToken token)
    {
        if (dto == null) return BadRequest();

        var plan = await _context.Plans.FindAsync(new object[] { dto.PlanId }, token);
        if (plan == null) return NotFound("Plan not found");

        var procedure = await _context.Procedures.FindAsync(new object[] { dto.ProcedureId }, token);
        if (procedure == null) return NotFound("Procedure not found");

        // avoid duplicates
        var exists = await _context.ProcedureAssignments
            .AnyAsync(pa => pa.PlanId == dto.PlanId && pa.ProcedureId == dto.ProcedureId && pa.UserId == dto.UserId, token);

        if (!exists)
        {
            var pa = new RL.Data.DataModels.ProcedureAssignment
            {
                PlanId = dto.PlanId,
                ProcedureId = dto.ProcedureId,
                UserId = dto.UserId,
                UserName = dto.UserName
            };

            _context.ProcedureAssignments.Add(pa);
            await _context.SaveChangesAsync(token);
        }

        // return updated plan (includes assignments)
        var updatedPlan = await _context.Plans
            .Include(p => p.PlanProcedures).ThenInclude(pp => pp.Procedure)
            .Include(p => p.ProcedureAssignments)
            .FirstOrDefaultAsync(p => p.PlanId == dto.PlanId, token);

        return Ok(updatedPlan);
    }

    [HttpDelete("RemoveUser")]
    public async Task<IActionResult> RemoveUser([FromBody] RemoveUserDto dto, CancellationToken token)
    {
        if (dto == null) return BadRequest();

        var assignment = await _context.ProcedureAssignments
            .FirstOrDefaultAsync(pa => pa.PlanId == dto.PlanId && pa.ProcedureId == dto.ProcedureId && pa.UserId == dto.UserId, token);

        if (assignment != null)
        {
            _context.ProcedureAssignments.Remove(assignment);
            await _context.SaveChangesAsync(token);
        }

        var updatedPlan = await _context.Plans
            .Include(p => p.PlanProcedures).ThenInclude(pp => pp.Procedure)
            .Include(p => p.ProcedureAssignments)
            .FirstOrDefaultAsync(p => p.PlanId == dto.PlanId, token);

        return Ok(updatedPlan);
    }

    [HttpDelete("RemoveAllUsers")]
    public async Task<IActionResult> RemoveAllUsers([FromBody] RemoveAllUsersDto dto, CancellationToken token)
    {
        if (dto == null) return BadRequest();

        var assignments = _context.ProcedureAssignments
            .Where(pa => pa.PlanId == dto.PlanId && pa.ProcedureId == dto.ProcedureId);

        _context.ProcedureAssignments.RemoveRange(assignments);
        await _context.SaveChangesAsync(token);

        var updatedPlan = await _context.Plans
            .Include(p => p.PlanProcedures).ThenInclude(pp => pp.Procedure)
            .Include(p => p.ProcedureAssignments)
            .FirstOrDefaultAsync(p => p.PlanId == dto.PlanId, token);

        return Ok(updatedPlan);
    }


    [HttpPost]
    public async Task<IActionResult> PostPlan(CreatePlanCommand command, CancellationToken token)
    {
        var response = await _mediator.Send(command, token);

        return response.ToActionResult();
    }

    [HttpPost("AddProcedureToPlan")]
    public async Task<IActionResult> AddProcedureToPlan(AddProcedureToPlanCommand command, CancellationToken token)
    {
        var response = await _mediator.Send(command, token);

        return response.ToActionResult();
    }


}
