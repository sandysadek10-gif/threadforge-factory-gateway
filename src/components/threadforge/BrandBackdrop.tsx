import fabric from "@/assets/threadforge-fabric.webp.asset.json";

export function BrandBackdrop() {
  return <>
    <img src={fabric.url} alt="" width={1672} height={941} fetchPriority="high" className="tf-backdrop-img" />
    <div className="tf-veil" aria-hidden="true" />
    <span className="tf-corner tf-corner--tl" aria-hidden="true" />
    <span className="tf-corner tf-corner--tr" aria-hidden="true" />
    <span className="tf-corner tf-corner--bl" aria-hidden="true" />
    <span className="tf-corner tf-corner--br" aria-hidden="true" />
  </>;
}