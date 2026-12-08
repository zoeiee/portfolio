import test from "node:test";
import assert from "node:assert/strict";
import { TEMPORARY_PROJECTS, type Project } from "../data/projects.ts";
import { boardRegionIds, projectLinks } from "./notebook/model.ts";
import { notebookEntryFrame, notebookStars } from "./notebook/entry.ts";

test("temporary project boards have separate slugs and no published notes", () => {
  assert.deepEqual(TEMPORARY_PROJECTS.map(project => [project.slug, project.title]), [
    ["project-1", "Project 1"], ["project-2", "Project 2"],
  ]);
  for (const project of TEMPORARY_PROJECTS) {
    assert.equal(project.placeholder, true);
    assert.equal(project.problem, undefined);
    assert.deepEqual(boardRegionIds(project), ["geometry", "motion", "models", "numerics"]);
  }
});

test("a published project shows only populated whiteboard regions and safe links", () => {
  const project: Project = {
    id: "fixture", slug: "fixture", title: "Test only",
    problem: " ", derivations: [{ type: "equation", expression: "1 + 1 = 2", description: "Sum" }],
    repositoryUrl: "javascript:alert(1)", documentationUrl: "https://example.com/notes",
  };
  assert.deepEqual(boardRegionIds(project), ["method", "results"]);
  assert.deepEqual(projectLinks(project), [{ label: "Documentation", href: "https://example.com/notes" }]);
  assert.deepEqual(boardRegionIds({ id: "empty", slug: "empty", title: "Title" }), []);
});

test("mathematical emergence overlaps paper formation before the notebook settles",()=>{
  const initial=notebookEntryFrame(0),middle=notebookEntryFrame(1500),final=notebookEntryFrame(2800);assert.equal(initial.labels,1);assert.equal(initial.paper,0);assert(middle.paper>0&&middle.fold>0&&middle.math>0);assert.equal(final.book,1);assert.equal(final.field,0);assert.equal(final.math,0);
  const stars=notebookStars(1440,900);assert.equal(stars.length,130);assert.deepEqual(stars,notebookStars(1440,900));assert(stars.every(p=>p.x>=0&&p.x<=1440&&p.y>=0&&p.y<=900));
});
