import React from "react";
import { Card, Row, Col, Statistic, Typography, Progress } from "antd";
import {
  UserOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  ShoppingOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";

const { Title } = Typography;

const Dashboard: React.FC = () => {
  const { t } = useTranslation();

  const stats = [
    {
      title: t("dashboard.stats.totalUsers"),
      value: 1234,
      icon: <UserOutlined className="text-blue-500" />,
      color: "#1890ff",
      progress: 75,
    },
    {
      title: t("dashboard.stats.totalOrders"),
      value: 856,
      icon: <ShoppingCartOutlined className="text-green-500" />,
      color: "#52c41a",
      progress: 60,
    },
    {
      title: t("dashboard.stats.totalRevenue"),
      value: 42850,
      prefix: "$",
      icon: <DollarOutlined className="text-yellow-500" />,
      color: "#faad14",
      progress: 85,
    },
    {
      title: t("dashboard.stats.totalProducts"),
      value: 312,
      icon: <ShoppingOutlined className="text-purple-500" />,
      color: "#722ed1",
      progress: 45,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Title level={2}>{t("dashboard.title")}</Title>
        <p className="text-gray-600 dark:text-gray-400">
          {t("dashboard.welcome")}
        </p>
      </div>

      <Row gutter={[16, 16]}>
        {stats.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card
              className="hover:shadow-lg transition-shadow duration-300"
              bodyStyle={{ padding: "24px" }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="text-2xl">{stat.icon}</div>
                <Progress
                  type="circle"
                  percent={stat.progress}
                  size={50}
                  strokeColor={stat.color}
                  format={() => `${stat.progress}%`}
                />
              </div>
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={stat.prefix}
                valueStyle={{
                  color: stat.color,
                  fontSize: "24px",
                  fontWeight: "bold",
                }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="Recent Activity" className="h-96">
            <div className="flex items-center justify-center h-full text-gray-400">
              Chart placeholder - Recent activity data
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Quick Actions" className="h-96">
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
                <div className="flex items-center space-x-3">
                  <UserOutlined className="text-blue-500" />
                  <span>Add New User</span>
                </div>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors">
                <div className="flex items-center space-x-3">
                  <ShoppingOutlined className="text-green-500" />
                  <span>Add New Product</span>
                </div>
              </div>
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg cursor-pointer hover:bg-yellow-100 dark:hover:bg-yellow-900/40 transition-colors">
                <div className="flex items-center space-x-3">
                  <ShoppingCartOutlined className="text-yellow-500" />
                  <span>View Orders</span>
                </div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
