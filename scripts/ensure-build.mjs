import { execSync } from "child_process";
import { existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const marker = join(root, ".next", "required-server-files.json");

if (!existsSync(marker)) {
  console.log(
    "\n[notio-clone] No production build found (.next/required-server-files.json missing).\n" +
      "Running `next build` once. For development, use: npm run dev\n"
  );
  execSync("npm run build", { cwd: root, stdio: "inherit", shell: true });
}
