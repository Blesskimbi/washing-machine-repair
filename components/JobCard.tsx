import type { Strings } from "@/lib/i18n";
import { WashingMachine } from "./icons";
import type { View } from "./ViewSwitch";

type Details = {
  service: string;
  appliance: string;
  technician: string;
  customer: string;
  address: string;
};

type Props = {
  t: Strings;
  details: Details;
  view: View;
  chip: string;
  chipClass: string;
};

export default function JobCard({ t, details, view, chip, chipClass }: Props) {
  // Each side wants to know who the other one is.
  const person =
    view === "customer"
      ? { label: t.technician, value: details.technician }
      : { label: t.customer, value: details.customer };

  return (
    <section className="card">
      <div className="row">
        <div className="job">
          <div className="job-icon">
            <WashingMachine />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="job-title">{details.service}</div>
            <div className="label">{details.appliance}</div>
          </div>
        </div>
        <span className={`badge ${chipClass}`}>{chip}</span>
      </div>

      <dl className="rows rows-tight">
        <div className="rows-line">
          <dt>{person.label}</dt>
          <dd>{person.value}</dd>
        </div>
        <div className="rows-line">
          <dt>{t.address}</dt>
          <dd>{details.address}</dd>
        </div>
      </dl>
    </section>
  );
}
