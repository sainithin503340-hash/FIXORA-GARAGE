import { ClipboardList } from "lucide-react";
import { C, FONT_DISPLAY } from "../data/theme";
import { EmptyState } from "../components/Shared";
import JobCard from "../components/JobCard";

export default function BookingsTab({ jobs, advanceJob, openReport }) {
  return (
    <div>
      <h2 style={{ fontFamily: FONT_DISPLAY, color: C.text }} className="text-3xl font-semibold mb-1">My bookings</h2>
      <p className="text-sm mb-6" style={{ color: C.textDim }}>Active jobs claimed by your garage — advance stages and capture pickup/drop-off condition here.</p>

      {jobs.length === 0 ? (
        <EmptyState icon={ClipboardList} text="Nothing active yet — approve a request from the queue to see it here." />
      ) : (
        jobs.map((j) => <JobCard key={j.id} job={j} onAdvance={advanceJob} onOpenReport={openReport} accent={C.teal} />)
      )}
    </div>
  );
}
