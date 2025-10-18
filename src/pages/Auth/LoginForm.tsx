import React, { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import logo from "../../assets/logoDark.png";
import logoLeft from "../../assets/login_fig.png";
import { useAppDispatch, useAppSelector } from "../../hooks/redux";
import { loginUser, clearError } from "../../store/Slices/authSlice";
import { useNavigate } from "@tanstack/react-router";
import { showErrorPopup } from "../../components/Messages/Popup";
import { useGlobalContext } from "../../contexts/TestContext";
import { useTranslation } from "react-i18next";

const LoginForm: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const { t } = useTranslation("common");

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { theme, language, setState } = useGlobalContext();

  const { isAuthenticated, loading, error } = useAppSelector(
    (state) => state.auth
  );

  // Navigate to dashboard after successful login
  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: "/dashboard" });
    }
  }, [isAuthenticated, navigate]);

  // Update auth error from Redux
  useEffect(() => {
    if (error) {
      setErrors((prev) => ({ ...prev, authError: error }));
    } else {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.authError;
        return newErrors;
      });
    }
  }, [error]);

  // Clear errors on unmount
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  // Simple validation
  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.username.trim()) newErrors.username = "Username is required";
    if (!formData.password.trim()) newErrors.password = "Password is required";
    return newErrors;
  };

  // Input change handler
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // Submit handler (button click, no form submit)
  const handleSubmit = async () => {
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) {
      showErrorPopup("Please fix the validation errors before submitting.");
      return;
    }

    try {
      const resultAction = await dispatch(loginUser(formData));

      if (loginUser.fulfilled.match(resultAction)) {
        // navigation handled in useEffect
      } else {
        setErrors((prev) => ({
          ...prev,
          authError: "Invalid username or password",
        }));
        showErrorPopup("Invalid username or password");
      }
    } catch {
      setErrors((prev) => ({
        ...prev,
        authError: "An unexpected error occurred. Please try again.",
      }));
      showErrorPopup("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left Section */}
      <div className="hidden md:flex md:w-3/4 bg-gray-50 bannerbackground justify-center p-8">
        <div className="text-center max-w-md mt-32">
          <h1 className="text-2xl md:text-3xl font-semibold text-gray-700 mb-8">
            Everyday is a new opportunity to excel
          </h1>
          <p className="text-gray-500 mb-14">By Vertics Team</p>
          <div className="relative w-full max-w-sm mx-auto">
            <img src={logoLeft} alt="Vertics Logo" className="w-90 mx-auto" />
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="w-full md:w-1/4 flex justify-center px-6 py-12">
        <div className="w-full max-w-xs mt-20 text-center">
          {/* Logo */}
          <div className="mb-8">
            <img src={logo} alt="Vertics Logo" className="w-60 mx-auto" />
          </div>

          {/* Login Fields */}
          <div className="space-y-5 text-left">
            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 mb-3"
              >
                Email
              </label>
              <input
                id="username"
                name="username"
                type="text"
                value={formData.username}
                onChange={handleInputChange}
                placeholder="Enter email"
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#a53a74]"
              />
              {errors.username && (
                <p className="text-xs text-red-500 mt-1">{errors.username}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700"
                >
                  Password
                </label>
                <span className="text-xs text-[#a53a74] hover:underline cursor-pointer">
                  Forgot password?
                </span>
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter password"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#a53a74]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500 mt-1">{errors.password}</p>
              )}
            </div>

            {/* Auth Error */}
            {errors.authError && (
              <p className="text-xs text-red-500 text-center">
                {errors.authError}
              </p>
            )}

            {/* Remember Me */}
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 text-[#a53a74] border-gray-300 rounded"
              />
              <label
                htmlFor="remember-me"
                className="ml-2 block text-sm text-gray-700"
              >
                {t("Remember Me")}
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="button" //  no native submit
              disabled={loading}
              onClick={handleSubmit}
              className="w-full bg-[#a53a74] text-white py-2 rounded text-sm font-medium hover:opacity-90 transition"
            >
              {loading ? "Logging in..." : "Log In"}
            </button>
          </div>

          {/* Terms */}
          <p className="text-xs text-gray-500 text-center mt-6">
            By clicking "Login", you agree to the company's{" "}
            <span className="text-[#a53a74] hover:underline cursor-pointer font-medium">
              {t("Terms & Conditions")}
            </span>
          </p>

          {/* Footer */}
          <p className="text-xs text-gray-400 text-center mt-4">
            © 2025 Vertics Software. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
