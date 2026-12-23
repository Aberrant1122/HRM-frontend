// Run against a local Next server with NEXT_PUBLIC_BACKEND_URL=http://127.0.0.1:13695/api.
// All API traffic is stubbed, including sign-in, employee creation and mail delivery.
const assert = require("node:assert/strict");
const engine = require(process.env.PLAYWRIGHT_MODULE || "playwright")[process.env.HRM_BROWSER || "chromium"];
const admin = { id: "42", email: "admin@example.invalid", fullName: "Test Admin", role: "admin", status: "active" };
const dept = { id: 8, name: "Test Studio" };

(async () => {
  const browser = await engine.launch({ executablePath: process.env.HRM_CHROME_PATH });
  try {
    for (const width of [390, 1366]) {
      const page = await browser.newPage({ viewport: { width, height: 850 } });
      page.setDefaultTimeout(8000);
      await page.addInitScript((user) => {
        localStorage.setItem("token", "synthetic-old");
        localStorage.setItem("user", JSON.stringify({ ...user, token: "synthetic-old" }));
      }, admin);
      let status = 401, catalog = [dept], identity = admin, inviteStatus = 401;
      let archived = false, restores = 0;
      const invites = [], creates = [];
      await page.route("**/*", async route => {
        const req = route.request(), url = new URL(req.url());
        if (url.hostname !== "127.0.0.1") return route.abort();
        if (url.port === "13694") return route.continue();
        if (url.port !== "13695") return route.abort();
        const reply = (status, json) => route.fulfill({ status, json, headers: {
          "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
        }});
        if (req.method() === "OPTIONS") return reply(204);
        if (url.pathname === "/api/auth/login") {
          if (identity === admin) status = 200;
          return reply(200, { user: identity, token: "synthetic-new" });
        }
        if (url.pathname === "/api/departments/8/restore" && req.method() === "POST") {
          restores++;
          catalog = [dept];
          return reply(200, { success: true });
        }
        if (url.pathname === "/api/departments") {
          if (req.method() === "POST") {
            creates.push(req.postDataJSON());
            if (archived) return reply(409, { message: "Archived", archivedDepartment: dept });
            return reply(201, { success: true, data: dept });
          }
          return reply(status, { success: status === 200, data: catalog });
        }
        if (url.pathname === "/api/auth/invite-employee") {
          invites.push([req.headers().authorization, req.postDataJSON().department]);
          return reply(inviteStatus, inviteStatus === 401 ? { message: "Session expired" } : { userId: 73, delivery: "sent" });
        }
        return reply(200, { success: false });
      });
      const open = () => page.goto("http://127.0.0.1:13694/admin/employees/add", { timeout: 90000 });
      const button = name => page.getByRole("button", { name, exact: true });
      const signIn = async () => {
        await page.getByLabel("Password", {exact:true}).fill("fictional-password");
        await button("Sign in and continue").click();
      };
      await open();
      await button("Sign in and continue").waitFor();
      assert.equal(await page.getByText("No departments available").count(), 0);
      identity = { ...admin, id: "77" };
      await signIn();
      await page.getByText(/same administrator/i).waitFor();
      assert.equal(await page.locator("#fullName").count(), 0);
      identity = { ...admin, role: "employee" };
      await signIn();
      await page.getByText(/same administrator/i).waitFor();
      assert.equal(await page.locator("#fullName").count(), 0);
      identity = admin;
      await signIn();
      await page.locator("#fullName").fill("Synthetic Employee");
      await page.locator("#email").fill("sample@example.invalid");
      await page.locator("#contactNumber").fill("00000000000");
      await page.locator("#position").fill("Test Role");
      await page.locator("#startDate").fill("2026-01-01");
      await page.getByText("Select employment type").click();
      await page.getByRole("option", {name:"Permanent"}).click();
      await page.locator("#department").click();
      await page.getByRole("option", {name:dept.name}).click();
      await button("Add Employee").click();
      await button("Sign in and continue").waitFor();
      assert.equal(await page.locator("#fullName").count(), 0);
      inviteStatus = 201;
      await signIn();
      await page.getByRole("combobox", {name:/Department/}).getByText(dept.name).waitFor();
      assert.equal(await page.locator("#fullName").inputValue(), "Synthetic Employee");
      assert.equal(invites.length, 1, "sign-in must never replay an invitation");
      await button("Add Employee").click();
      await page.getByText(/Account saved/).waitFor();
      assert.deepEqual(invites, Array(2).fill(["Bearer synthetic-new", dept.name]));
      status = 403;
      await open();
      await page.getByText(/permission to view departments/i).waitFor();
      assert.equal(await button("Add department").count(), 0);
      status = 503;
      await button("Retry departments").click();
      await page.getByText(/Could not load departments/i).waitFor();
      catalog = null;
      status = 200;
      await button("Retry departments").click();
      await button("Retry departments").waitFor();
      catalog = [];
      await button("Retry departments").click();
      await button("Add department").click();
      await page.locator("#newDepartment").fill(dept.name);
      await page.getByTitle("Add Department").click();
      await page.locator("#department").getByText(dept.name).waitFor();
      assert.deepEqual(creates, [{name:dept.name}]);
      assert.equal(invites.length, 2);
      archived = true;
      await open();
      await button("Add department").click();
      await page.locator("#newDepartment").fill(dept.name);
      await page.getByTitle("Add Department").click();
      await button("Restore Test Studio").waitFor();
      assert.equal(restores, 0);
      await button("Restore Test Studio").click();
      await page.locator("#department").getByText(dept.name).waitFor();
      assert.equal(restores, 1);
      assert.equal(invites.length, 2);
      await page.close();
      console.log("PASS", width, "session recovery, explicit submission, denial, retry, empty catalog and explicit restore");
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
