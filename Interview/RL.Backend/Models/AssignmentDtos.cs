namespace RL.Backend.Models
{
    public class AssignUserDto
    {
        public int PlanId { get; set; }
        public int ProcedureId { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; }
    }

    public class RemoveUserDto
    {
        public int PlanId { get; set; }
        public int ProcedureId { get; set; }
        public int UserId { get; set; }
    }

    public class RemoveAllUsersDto
    {
        public int PlanId { get; set; }
        public int ProcedureId { get; set; }
    }
}
