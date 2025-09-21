using MediatR;
using RL.Data;
using RL.Data.DataModels;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;

namespace RL.Backend.Commands.Handlers.Plans
{
    public class AssignUsersToPlanProcedureCommandHandler : IRequestHandler<AssignUsersToPlanProcedureCommand, bool>
    {
        private readonly RLContext _context;

        public AssignUsersToPlanProcedureCommandHandler(RLContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(AssignUsersToPlanProcedureCommand request, CancellationToken cancellationToken)
        {
            // Remove existing assignments for this plan/procedure
            var existing = _context.AssignedUsers.Where(x => x.PlanId == request.PlanId && x.ProcedureId == request.ProcedureId);
            _context.AssignedUsers.RemoveRange(existing);

            // Add new assignments
            var newAssignments = request?.UserIds?.Select(userId => new AssignedPlanProcedureUser
            {
                PlanId = request.PlanId,
                ProcedureId = request.ProcedureId,
                UserId = userId
            });

            await _context.AssignedUsers.AddRangeAsync(newAssignments, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}
