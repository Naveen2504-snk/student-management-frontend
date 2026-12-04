import { expect, test } from "@playwright/test";

interface Student {
  id: number;
  name: string;
  email: string;
  age: number;
}

test.describe("Student Management", () => {
  test("displays empty state when no students exist", async ({ page }) => {
    await page.route("**/students", async (route) => {
      await route.fulfill({ json: [] });
    });

    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Student Management" })).toBeVisible();
    await expect(page.getByText("No students found.")).toBeVisible();
  });

  test("adds a new student and displays it in the list", async ({ page }) => {
    const students: Student[] = [];

    await page.route("**/students", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({ json: students });
        return;
      }

      if (route.request().method() === "POST") {
        const body = route.request().postDataJSON() as Omit<Student, "id">;
        const created: Student = { id: students.length + 1, ...body };
        students.push(created);
        await route.fulfill({ status: 201, json: created });
      }
    });

    await page.goto("/");

    await page.getByLabel("Name").fill("Aarav Kumar");
    await page.getByLabel("Email").fill("aarav@example.com");
    await page.getByLabel("Age").fill("21");
    await page.getByRole("button", { name: "Add Student" }).click();

    await expect(page.getByRole("cell", { name: "Aarav Kumar", exact: true })).toBeVisible();
    await expect(page.getByRole("cell", { name: "aarav@example.com", exact: true })).toBeVisible();
    await expect(page.getByRole("cell", { name: "21", exact: true })).toBeVisible();
    await expect(page.getByLabel("Name")).toHaveValue("");
  });

  test("deletes a student from the list", async ({ page }) => {
    let students: Student[] = [
      { id: 1, name: "Diya Nair", email: "diya@example.com", age: 20 },
    ];

    await page.route("**/students", async (route) => {
      await route.fulfill({ json: students });
    });

    await page.route("**/students/*", async (route) => {
      if (route.request().method() === "DELETE") {
        const id = Number(route.request().url().split("/").pop());
        students = students.filter((s) => s.id !== id);
        await route.fulfill({ json: { message: "Student deleted successfully" } });
      }
    });

    await page.goto("/");

    await expect(page.getByRole("cell", { name: "Diya Nair", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Delete Diya Nair" }).click();

    await expect(page.getByRole("cell", { name: "Diya Nair", exact: true })).not.toBeVisible();
    await expect(page.getByText("No students found.")).toBeVisible();
  });

  test("shows error message when loading students fails", async ({ page }) => {
    await page.route("**/students", async (route) => {
      await route.fulfill({ status: 500, json: { detail: "Server error" } });
    });

    await page.goto("/");

    await expect(page.getByRole("alert")).toContainText("Failed to load students.");
  });
});
