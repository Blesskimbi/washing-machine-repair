import { orderImage } from "@/lib/demoJob";
import { WashingMachine } from "./icons";

type Props = {
  /** what the thumbnail stands for, used as alt text on a real photo and
   *  as the label of the fallback tile */
  alt: string;
  large?: boolean;
};

/** The order's thumbnail. There is no photograph in this demo, so it falls
 *  back to the appliance icon on the same rounded tile the job card uses.
 *  Set orderImage in lib/demoJob.ts to show a real one. */
export default function OrderThumb({ alt, large }: Props) {
  const cls = `order-thumb${large ? " order-thumb-lg" : ""}`;

  if (orderImage) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={cls} src={orderImage.src} alt={orderImage.alt || alt} />;
  }

  return (
    <div className={cls} role="img" aria-label={alt}>
      <WashingMachine size={large ? 28 : 22} />
    </div>
  );
}
