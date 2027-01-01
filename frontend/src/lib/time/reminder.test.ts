import { describe, expect, it } from "vitest";
import { getReminderStatus } from "./reminder";

describe("getReminderStatus", () => {
  it("returns null when there is no reminder limit", () => {
    expect(getReminderStatus(50, null)).toBeNull();
    expect(getReminderStatus(50, undefined)).toBeNull();
  });

  it("returns On track below 80% of the limit", () => {
    expect(getReminderStatus(7, 10)).toEqual({
      status: "on_track",
      label: "On track",
    });
    expect(getReminderStatus(0, 10)).toEqual({
      status: "on_track",
      label: "On track",
    });
  });

  it("returns Due soon at exactly 80% and just below 100%", () => {
    expect(getReminderStatus(8, 10)).toEqual({
      status: "due_soon",
      label: "Due soon",
    });
    expect(getReminderStatus(9, 10)).toEqual({
      status: "due_soon",
      label: "Due soon",
    });
  });

  it("returns It's been a while at or past 100% of the limit", () => {
    expect(getReminderStatus(10, 10)).toEqual({
      status: "overdue",
      label: "It's been a while",
    });
    expect(getReminderStatus(25, 10)).toEqual({
      status: "overdue",
      label: "It's been a while",
    });
  });
});
