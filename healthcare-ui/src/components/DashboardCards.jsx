import { Users, UserPlus, FileText, Clock } from "lucide-react";

function DashboardCards({ stats }) {
  const cards = [
    {
      label: "Total Patients",
      value: stats.totalPatients,
      icon: <Users size={20} />,
    },
    {
      label: "Today's Registrations",
      value: stats.todaysRegistrations,
      icon: <UserPlus size={20} />,
    },
    {
      label: "Pre-Authorization Requests",
      value: stats.totalPreAuthorizations,
      icon: <FileText size={20} />,
    },
    {
      label: "Pending Requests",
      value: stats.pendingPreAuthorizations,
      icon: <Clock size={20} />,
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card) => (
        <div className="stat-card" key={card.label}>
          <div>
            <div className="stat-label">{card.label}</div>
            <div className="stat-value">{card.value}</div>
          </div>
          <div className="stat-icon">{card.icon}</div>
        </div>
      ))}
    </div>
  );
}

export default DashboardCards;
