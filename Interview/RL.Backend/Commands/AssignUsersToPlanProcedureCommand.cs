using MediatR;
using System.Collections.Generic;

namespace RL.Backend.Commands
{
    public class AssignUsersToPlanProcedureCommand : IRequest<bool>
    {
        public int PlanId { get; set; }
        public int ProcedureId { get; set; }
        public List<int>? UserIds { get; set; }
    }
}
