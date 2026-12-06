import type { RefObject } from "react";
import type { StoryChapter as Chapter } from "@/lib/impossible-room/content";

export function StoryChapter({ chapter, readingRef, headingRef, onScroll }: {
  chapter: Chapter; readingRef: RefObject<HTMLDivElement | null>; headingRef: RefObject<HTMLHeadingElement | null>; onScroll: () => void;
}) {
  return <div className="room-reading-scroll" ref={readingRef} data-chapter={chapter.id} tabIndex={0} aria-label={`${chapter.object} story. Scroll to read, then scroll again to continue.`} onScroll={onScroll}>
    <div className="room-reading-content" key={chapter.id}>
      <p className="room-chapter-theme">{chapter.object}<span aria-hidden="true"> · </span>{chapter.theme}</p>
      <h3 id="room-chapter-heading" ref={headingRef} tabIndex={-1}>{chapter.heading}</h3>
      {chapter.paragraphs.map((paragraph,i) => <p className="room-paragraph" key={i}>{paragraph}</p>)}
      {chapter.index && <div className="room-technical-index">{chapter.index.map(group => <section key={group.heading}><h4>{group.heading}</h4><ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul></section>)}</div>}
      {chapter.record && <div className="room-academic-record">
        <p className="room-record-institution">{chapter.record.institution}</p><p>{chapter.record.degree}</p><p>{chapter.record.dates}</p>
        <div className="room-record-results"><p>Current CGPA: <strong>{chapter.record.cgpa}</strong></p>{chapter.record.semesters.map(semester => <p key={semester}>{semester}</p>)}</div>
      </div>}
      <div className="room-reading-end" aria-hidden="true" />
    </div>
  </div>;
}
