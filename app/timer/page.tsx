import ServiceClock from "@/components/ServiceClock";

/** The service timer on its own page. It owns its clock and its saved
 *  sessions and touches nothing else in the app, so any service can mount
 *  it with its own rate: <ServiceClock rate={20} ratePer="hour"
 *  billingUnit="second" currency="USD" />. */
export default function TimerPage() {
  return <ServiceClock />;
}
