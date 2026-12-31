// Load .env before anything else: some route modules read their API keys on import
require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const connectDB = require("./config/db");
const clientUrl = require("./config/clientUrl");
const socket = require("./socket");
const authRoutes = require("./modules/auth/auth.routes");
const dashboardRoutes = require("./modules/dashboard/dashboard.routes");
const complaintRoutes = require("./modules/complaint/complaint.routes");
const notificationRoutes = require("./modules/notification/notification.routes");
const supportRoutes = require("./modules/support/support.routes");
const adminRoutes = require("./modules/admin/admin.routes");
const departmentRoutes = require("./modules/department/department.routes");
const employeeRoutes = require("./modules/employee/employee.routes");
const adminComplaintRoutes = require("./modules/complaint/adminComplaint.routes");
const adminSupportRoutes = require("./modules/support/adminSupport.routes");
const announcementRoutes = require("./modules/announcement/announcement.routes");
const adminAnnouncementRoutes = require("./modules/announcement/adminAnnouncement.routes");
const employeeSelfRoutes = require("./modules/employee/employeeSelf.routes");
const publicRoutes = require("./modules/public/public.routes");
const { servePhoto } = require("./middleware/upload.middleware");
const path = require("path");

const app = express();

app.use(cors({
  origin: clientUrl,
  credentials: true,
}));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server is running successfully!");
});

app.get("/api/status", (req, res) => {
  res.json({ success: true, temporaryDatabase: connectDB.isTemporary() });
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));
app.get("/uploads/:filename", servePhoto);
app.use("/api/notifications", notificationRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/admin/complaints", adminComplaintRoutes);
app.use("/api/admin/support-tickets", adminSupportRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/admin/announcements", adminAnnouncementRoutes);
app.use("/api/employee", employeeSelfRoutes);
app.use("/api/public", publicRoutes);

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
socket.init(server);

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});