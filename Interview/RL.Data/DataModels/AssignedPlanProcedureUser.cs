using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace RL.Data.DataModels;

public class AssignedPlanProcedureUser
{
	[Key]
	public int Id { get; set; }

	[ForeignKey("Plan")]
	public int PlanId { get; set; }
	public virtual Plan Plan { get; set; }

	[ForeignKey("Procedure")]
	public int ProcedureId { get; set; }
	public virtual Procedure Procedure { get; set; }

	[ForeignKey("User")]
	public int UserId { get; set; }
	public virtual User User { get; set; }
}
