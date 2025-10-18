const baseConfig = {
  //Local Backend Server IP
  // baseURL: "http://192.168.0.112:8080",
  //baseURL: "http://192.168.0.112:2030",
  //Live Server IP
  //baseURL: "http://38.242.131.127:8443",
  //baseURL: "http://38.242.131.127:1020",
  // above cloud
  //baseURL: "http://195.7.5.155:1030",
  //baseURL: "http://192.168.0.106:9585",

  //baseURL:"http://195.7.5.155:1030",

  //baseURL: "http://38.242.131.127:7883/api"

  // baseURL:"http://192.168.0.106:1020/api"
  baseURL:
    import.meta.env.VITE_APP_HFGHF_API_URL || "http://localhost:3000/api",
};

export default baseConfig;
