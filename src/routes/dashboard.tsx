import { createFileRoute, redirect } from "@tanstack/react-router";
import {
  Card,
  Row,
  Col,
  Typography,
  theme,
  ConfigProvider,
  Layout,
  Table,
} from "antd";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area,
  Label,
} from "recharts";
import {
  CalendarOutlined,
  BankOutlined,
  FileTextOutlined,
  MessageOutlined,
  DollarOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

const { Text, Title } = Typography;
const { Content } = Layout;

const PRIMARY = "#a53a74";
const LIGHT_PRIMARY = "#fbe7f1";
const DARK_PRIMARY = "#832c5c";
const COLORS = [PRIMARY, DARK_PRIMARY, "#e7a8c3"];
const BG_COLOR = "#fdf9fb";

// ------------------- DATA -------------------
const propertyData = [
  { name: "Occupied", value: 298 },
  { name: "Vacant", value: 249 },
  { name: "Maintenance", value: 85 },
];

const revenueData = [
  { month: "Apr", expense: 15000, income: 8000 },
  { month: "May", expense: 25000, income: 12000 },
  { month: "Jun", expense: 35000, income: 15000 },
  { month: "Jul", expense: 38000, income: 18000 },
  { month: "Aug", expense: 28000, income: 16000 },
  { month: "Sep", expense: 35000, income: 20000 },
  { month: "Oct", expense: 38000, income: 15000 },
  { month: "Nov", expense: 0, income: 0 },
];

const leaseExpiryData = [
  { name: "< 30 days", value: 8 },
  { name: "31-60 days", value: 16 },
  { name: "61-90 days", value: 22 },
];

const maintenanceData = [
  { status: "New", value: 3 },
  { status: "Assigned", value: 16 },
  { status: "Closed", value: 36 },
];

const completionTrend = [
  { month: "Jan", rate: 95 },
  { month: "Feb", rate: 92 },
  { month: "Mar", rate: 96 },
  { month: "Apr", rate: 94 },
  { month: "May", rate: 97 },
  { month: "Jun", rate: 98 },
];

const bouncedChequeData = [
  {
    key: 1,
    customer: "John Doe",
    chequeNumber: "CHK12345",
    amount: 1200,
    date: "2025-09-01",
  },
  {
    key: 2,
    customer: "Alice Smith",
    chequeNumber: "CHK12346",
    amount: 950,
    date: "2025-08-28",
  },
  {
    key: 3,
    customer: "Bob Johnson",
    chequeNumber: "CHK12347",
    amount: 1800,
    date: "2025-08-25",
  },
  {
    key: 4,
    customer: "Emma Williams",
    chequeNumber: "CHK12348",
    amount: 500,
    date: "2025-08-20",
  },
  {
    key: 5,
    customer: "Michael Brown",
    chequeNumber: "CHK12349",
    amount: 1500,
    date: "2025-08-18",
  },
];

const bouncedChequeColumns = [
  { title: "Customer", dataIndex: "customer", key: "customer" },
  { title: "Cheque Number", dataIndex: "chequeNumber", key: "chequeNumber" },
  {
    title: "Amount",
    dataIndex: "amount",
    key: "amount",
    render: (value: number) => `AED ${value.toLocaleString()}`,
  },
  { title: "Date", dataIndex: "date", key: "date" },
];

// ------------------- COMPONENT -------------------
const DashboardComponent = () => {
  theme.useToken();

  return (
    <ConfigProvider theme={{ token: { colorPrimary: PRIMARY } }}>
      <Layout style={{ minHeight: "100vh", overflow: "hidden" }}>
        <Content
          style={{
            backgroundColor: BG_COLOR,
            padding: 14,
            overflowY: "auto",
            maxHeight: "100vh",
          }}
        >
          {/* Row 1: Revenue + Expiring Leases + Collections */}

          {/* Row 2: Occupancy + Properties + Maintenance */}
          {/* Row 3: Summary Cards */}
          <Row gutter={[16, 16]}>
            {[
              {
                title: "Total New Enquiries",
                value: 5,
                sub: "",
                icon: <MessageOutlined />,
              },
              {
                title: "Total Units Booked",
                value: 9,
                sub: "",
                icon: <BankOutlined />,
              },
              {
                title: "Total New Contracts",
                value: 2,
                sub: "",
                icon: <FileTextOutlined />,
              },
              {
                title: "Total Expired/Terminated",
                value: 4,
                sub: "",
                icon: <ReloadOutlined />,
              },
            ].map((data, i) => (
              <Col xs={24} sm={12} md={6} key={i}>
                <Card bordered={false} style={pillStyle}>
                  <div style={{ fontSize: 18, color: PRIMARY }}>
                    {data.icon}
                  </div>
                  <Title level={4} style={{ margin: 0 }}>
                    {data.prefix ? `${data.prefix}${data.value}` : data.value}
                  </Title>
                  <Text>{data.title}</Text>
                  {data.sub && (
                    <>
                      <br />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {data.sub}
                      </Text>
                    </>
                  )}
                </Card>
              </Col>
            ))}
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} md={8}>
              <Card
                style={{ ...cardStyle, height: 280 }}
                title="Maintenance Tasks"
                bodyStyle={{ padding: 8 }}
              >
                <Row gutter={[8, 8]} style={{ marginBottom: 8 }}>
                  {maintenanceData.map((m, i) => (
                    <Col xs={8} key={i}>
                      <div
                        style={{
                          backgroundColor: COLORS[i],
                          borderRadius: 12,
                          padding: 8,
                          textAlign: "center",
                          color: "#fff",
                        }}
                      >
                        <Title level={4} style={{ color: "#fff", margin: 0 }}>
                          {m.value}
                        </Title>
                        <Text style={{ color: "#fff" }}>{m.status}</Text>
                      </div>
                    </Col>
                  ))}
                </Row>
                <Text type="secondary" style={{ fontSize: 11 }}>
                  On-time Completion Rate
                </Text>
                <Title level={4} style={{ margin: 0 }}>
                  98%
                </Title>
                <ResponsiveContainer width="100%" height={60}>
                  <AreaChart data={completionTrend}>
                    <Area
                      type="monotone"
                      dataKey="rate"
                      stroke={PRIMARY}
                      fill={PRIMARY}
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card
                style={{ ...cardStyle, height: 280 }}
                title="Property Revenue Overview"
                bordered={false}
              >
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={revenueData}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="expense" fill={PRIMARY} name="Expense" />
                    <Bar dataKey="income" fill={DARK_PRIMARY} name="Income" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>

            <Col xs={24} md={8}>
              <Card
                style={{ ...cardStyle, height: 280 }}
                title="Overdue Payments / Collections"
                bordered={false}
              >
                <div style={{ maxHeight: 200, overflowY: "auto" }}>
                  <Table
                    columns={bouncedChequeColumns}
                    dataSource={bouncedChequeData}
                    pagination={false}
                    size="small"
                  />
                </div>
              </Card>
            </Col>
          </Row>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={8}>
              <Card
                style={{ ...cardStyle, height: 280 }}
                title="Occupancy Rate"
              >
                <div style={circularMeter(72)}>
                  <div style={circularInner}>
                    <Title level={3} style={{ margin: 0, color: PRIMARY }}>
                      72%
                    </Title>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Occupied
                    </Text>
                  </div>
                </div>
              </Card>
            </Col>

            <Col xs={24} md={8}>
              <Card style={{ ...cardStyle, height: 280 }} title="Properties">
                <ResponsiveContainer width="100%" height={120}>
                  <PieChart>
                    <Pie
                      data={propertyData}
                      dataKey="value"
                      innerRadius={45}
                      outerRadius={60}
                    >
                      {propertyData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i]} />
                      ))}
                      <Label
                        value="632 Units"
                        position="center"
                        style={{ fontSize: "12px", fontWeight: "bold" }}
                      />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                {propertyData.map((p, i) => (
                  <Row key={i} justify="space-between">
                    <Text>{p.name}</Text>
                    <Text strong>{p.value}</Text>
                  </Row>
                ))}
              </Card>
            </Col>

            <Col xs={24} md={8}>
              <Card
                style={{ ...cardStyle, height: 280 }}
                title="Expiring Leases"
                bordered={false}
                bodyStyle={{
                  padding: 12,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                {/* Donut Chart */}
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <ResponsiveContainer width="100%" height={140}>
                    <PieChart>
                      <Pie
                        data={leaseExpiryData}
                        innerRadius={45}
                        outerRadius={65}
                        dataKey="value"
                      >
                        {leaseExpiryData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i]} />
                        ))}
                        <Label
                          value="46"
                          position="center"
                          style={{
                            fontSize: 18,
                            fontWeight: "bold",
                            fill: PRIMARY,
                          }}
                        />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-around",
                    marginTop: 8,
                  }}
                >
                  {leaseExpiryData.map((item, i) => (
                    <div key={i} style={{ textAlign: "center" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                          justifyContent: "center",
                        }}
                      >
                        <div
                          style={{
                            width: 10,
                            height: 10,
                            backgroundColor: COLORS[i],
                            borderRadius: 2,
                          }}
                        />
                        <Text strong style={{ fontSize: 13 }}>
                          {item.value}
                        </Text>
                      </div>
                      <Text style={{ fontSize: 11 }}>{item.name}</Text>
                    </div>
                  ))}
                </div>
              </Card>
            </Col>
          </Row>
        </Content>
      </Layout>
    </ConfigProvider>
  );
};

// ------------------- STYLES -------------------
const cardStyle = {
  borderRadius: 16,
  boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
  backgroundColor: "#fff",
  padding: 8,
  marginBottom: 16,
  marginTop: 16,
};

const pillStyle = {
  borderRadius: 16,
  padding: 12,
  textAlign: "center",
  height: 120,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
};

const circularMeter = (percent: number) => ({
  width: 120,
  height: 120,
  borderRadius: "50%",
  background: `conic-gradient(${PRIMARY} 0 ${percent * 3.6}deg, #e0e0e0 ${percent * 3.6}deg 360deg)`,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "0 auto",
});

const circularInner = {
  width: 90,
  height: 90,
  backgroundColor: "#fff",
  borderRadius: "50%",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
};

export const Route = createFileRoute("/dashboard")({
  beforeLoad: ({ context }) => {
    if (!context.isAuthenticated) {
      redirect({
        to: "/login",
        search: {
          clientId: 66,
        },
      });
    }
  },

  component: DashboardComponent,
});
