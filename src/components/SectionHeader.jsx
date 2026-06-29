// Reusable section header: bold title on the right, "view all" link on the left (RTL).
export default function SectionHeader({ title }) {
  return (
    <div className="mb-8 flex items-center justify-between">
      <h2 className="text-3xl font-bold text-brand-darker sm:text-[36px] sm:leading-[54px]">
        {title}
      </h2>
      <a
        href="#"
        className="text-2xl font-medium text-brand-darker transition-opacity hover:opacity-70"
      >
        عرض الكل
      </a>
    </div>
  )
}
