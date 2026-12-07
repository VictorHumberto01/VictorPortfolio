import TimeMachine from "@/components/os/TimeMachine";

// Archived version: keep a way back to the present.
export default function ArchivedLayout({ children }) {
  return (
    <>
      {children}
      <div className="fixed bottom-4 left-4 z-[90]">
        <TimeMachine variant="legacy" up />
      </div>
    </>
  );
}
