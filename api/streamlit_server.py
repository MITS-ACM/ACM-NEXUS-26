import os
import sys
import subprocess
import time
from http.server import BaseHTTPRequestHandler, HTTPServer

# This serverless wrapper is a best-effort demo to launch Streamlit inside
# a Vercel Python function. Vercel serverless functions are not designed to
# run long-lived background processes; for production you should deploy
# Streamlit on a VM, Docker, Render, Fly, or Streamlit Cloud.

PORT = int(os.environ.get("PORT", "8080"))
APP_DIR = os.path.join(os.getcwd(), "Insidra")
STREAMLIT_CMD = [sys.executable, "-m", "streamlit", "run", "dashboard.py", "--server.port", str(PORT), "--server.headless", "true"]


def ensure_requirements():
    # Vercel installs requirements listed in requirements.txt automatically.
    return


class SimpleHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        # Basic health check endpoint
        if self.path == "/__health":
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(b"ok")
            return

        # For any other path return a redirect to the Streamlit root
        self.send_response(302)
        self.send_header("Location", "/")
        self.end_headers()


def start_streamlit():
    # Change into the app directory
    os.chdir(APP_DIR)

    # Launch streamlit as a subprocess
    proc = subprocess.Popen(
        STREAMLIT_CMD,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )

    # Wait a short time for Streamlit to start
    for _ in range(30):
        line = proc.stderr.readline()
        if not line:
            time.sleep(0.1)
            continue
        decoded = line.decode(errors="ignore")
        if "Network URL" in decoded or "HttpServer" in decoded:
            break

    return proc


def main():
    ensure_requirements()

    # Start a tiny HTTP-health check endpoint that returns a redirect; the
    # real Streamlit process serves the UI on the same port.
    server = HTTPServer(("0.0.0.0", PORT), SimpleHandler)

    try:
        proc = start_streamlit()
    except Exception as e:
        print("Failed to start Streamlit:", e)
        raise

    try:
        print(f"Serving health endpoint on port {PORT}")
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        try:
            proc.terminate()
        except Exception:
            pass


if __name__ == "__main__":
    main()
