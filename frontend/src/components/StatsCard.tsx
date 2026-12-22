
type StatsCardProps = {
  title: string;
  value: string;
  description: string;
};

function StatsCard({ title, value, description }: StatsCardProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <p className="text-slate-400 text-sm">{title}</p>

      <h3 className="text-3xl font-bold text-white mt-3">
        {value}
      </h3>

      <p className="text-slate-500 text-sm mt-2">
        {description}
      </p>
    </div>
  );
}

export default StatsCard;
