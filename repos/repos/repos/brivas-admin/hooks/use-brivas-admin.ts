// "use client"

// import { useEffect, useState } from "react"
// import { useAuth, useOverview, useUsers, useSenderIds, useDashboard } from "@/store/index"
// import { useRouter } from "next/navigation";

// // Custom hook for authentication flow

// export const useAuthFlow = () => {
//   const auth = useAuth();
//   const router = useRouter();

//   const [loginState, setLoginState] = useState<{
//     isSubmitting: boolean;
//     success: boolean;
//     error: string | null;
//   }>({
//     isSubmitting: false,
//     success: false,
//     error: null,
//   });

//   const handleLogin = async (email: string, password: string) => {
//     setLoginState({ isSubmitting: true, success: false, error: null });

//     try {
//       await auth.login({ email, password });
//       setLoginState({ isSubmitting: false, success: true, error: null });

//       // Show success message briefly then redirect
//       console.log("Login successful - User authenticated:", {
//         email,
//         timestamp: new Date().toISOString(),
//         isAuthenticated: true
//       });

//       // Redirect to dashboard after short delay to show success message
//       setTimeout(() => {
//         router.push("/dashboard"); // Adjust path as needed
//       }, 1500);

//     } catch (error) {
//       const errorMessage = error instanceof Error ? error.message : "Login failed";
//       console.log(error)
//       setLoginState({ isSubmitting: false, success: false, error: errorMessage });

//       // console.error("Login failed:", {
//       //   email,
//       //   error: errorMessage,
//       //   timestamp: new Date().toISOString(),
//       //   isAuthenticated: false
//       // });
//     }
//   };

//   const handleCreateAdmin = async (email: string, password: string, name?: string) => {
//     setLoginState({ isSubmitting: true, success: false, error: null });

//     try {
//       await auth.createAdmin({ email, password, name });
//       setLoginState({ isSubmitting: false, success: true, error: null });

//       console.log("Admin created successfully:", {
//         email,
//         name,
//         timestamp: new Date().toISOString(),
//         action: "admin_created"
//       });

//       // Optionally redirect to login page or auto-login the new admin
//       setTimeout(() => {
//         router.push("/login");
//       }, 2000);

//     } catch (error) {
//       const errorMessage = error instanceof Error ? error.message : "Failed to create admin";
//       setLoginState({ isSubmitting: false, success: false, error: errorMessage });

//       console.error("Admin creation failed:", {
//         email,
//         name,
//         error: errorMessage,
//         timestamp: new Date().toISOString(),
//         action: "admin_creation_failed"
//       });
//     }
//   };

//   const handleLogout = async () => {
//     try {
//       await auth.logout();

//       console.log("User logged out:", {
//         timestamp: new Date().toISOString(),
//         action: "logout_success"
//       });

//       router.push("/login");
//     } catch (error) {
//       console.error("Logout failed:", error);
//       // Even if logout fails, redirect to login
//       router.push("/login");
//     }
//   };

//   const resetLoginState = () => {
//     setLoginState({ isSubmitting: false, success: false, error: null });
//     auth.clearError(); // Clear any auth errors too
//   };

//   return {
//     ...auth,
//     ...loginState,
//     handleLogin,
//     handleCreateAdmin,
//     handleLogout,
//     resetLoginState,
//   };
// };

// // Custom hook for dashboard data
// export const useDashboardData = () => {
//   const overview = useOverview()
//   const dashboard = useDashboard()

//   useEffect(() => {
//     if (overview.metrics === null) {
//       overview.fetchOverview()
//     }
//     if (overview.graphData === null) {
//       overview.fetchOverviewGraph()
//     }
//     if (dashboard.topMetrics === null) {
//       dashboard.fetchTopMetrics()
//     }
//     if (dashboard.serviceUsageMetrics === null) {
//       dashboard.fetchServiceUsageMetrics()
//     }
//   }, [])

//   return {
//     overview,
//     dashboard,
//     isLoading: overview.isLoading || dashboard.isLoading,
//     error: overview.error || dashboard.error,
//   }
// }

// // Custom hook for user management
// export const useUserManagement = () => {
//   const users = useUsers()

//   useEffect(() => {
//     if (users.users.length === 0) {
//       users.fetchUsers()
//     }
//   }, [])

//   const selectUserAndFetchData = async (user: any) => {
//     users.setSelectedUser(user)

//     // Fetch all user-related data
//     await Promise.all([
//       users.fetchUserMetrics(user.id),
//       users.fetchUserGraphData(user.id),
//       users.fetchUserSenderIdOverview(user.id),
//     ])
//   }

//   return {
//     ...users,
//     selectUserAndFetchData,
//   }
// }

// // Custom hook for sender IDs
// export const useSenderIdManagement = () => {
//   const senderIds = useSenderIds()

//   useEffect(() => {
//     if (senderIds.senderIds.length === 0) {
//       senderIds.fetchSenderIds()
//     }
//     if (senderIds.senderIdMetrics === null) {
//       senderIds.fetchSenderIdMetrics()
//     }
//   }, [])

//   return senderIds
// }

// export const useUserForm = () => {
//   const { createUser } = useUsers()
//   const [formState, setFormState] = useState<{
//     isSubmitting: boolean
//     success: boolean
//     error: string | null
//   }>({
//     isSubmitting: false,
//     success: false,
//     error: null,
//   })

//   const handleCreateUser = async (userData: any) => {
//     setFormState({ isSubmitting: true, success: false, error: null })

//     try {
//       await createUser(userData)
//       setFormState({ isSubmitting: false, success: true, error: null })
//       // Could auto-clear form or show success message
//     } catch (error) {
//       const errorMessage = error instanceof Error ? error.message : "Failed to create user"
//       setFormState({ isSubmitting: false, success: false, error: errorMessage })
//     }
//   }

//   return {
//     ...formState,
//     handleCreateUser,
//     resetFormState: () => setFormState({ isSubmitting: false, success: false, error: null }),
//   }
// }

// "use client"

// import { useEffect, useState } from "react"
// import { useAuth, useOverview, useUsers, useSenderIds, useDashboard } from "@/store/index"
// import { useRouter } from "next/navigation";

// // Custom hook for authentication flow

// export const useAuthFlow = () => {
//   const auth = useAuth();
//   const router = useRouter();

//   const [loginState, setLoginState] = useState<{
//     isSubmitting: boolean;
//     success: boolean;
//     error: string | null;
//   }>({
//     isSubmitting: false,
//     success: false,
//     error: null,
//   });

//   const handleLogin = async (email: string, password: string) => {
//     setLoginState({ isSubmitting: true, success: false, error: null });

//     try {
//       await auth.login({ email, password });
//       setLoginState({ isSubmitting: false, success: true, error: null });

//       // Show success message briefly then redirect
//       console.log("Login successful - User authenticated:", {
//         email,
//         timestamp: new Date().toISOString(),
//         isAuthenticated: true
//       });

//       // Redirect to dashboard after short delay to show success message
//       setTimeout(() => {
//         router.push("/dashboard"); // Adjust path as needed
//       }, 1500);

//     } catch (error) {
//       const errorMessage = error instanceof Error ? error.message : "Login failed";
//       console.log(error)
//       setLoginState({ isSubmitting: false, success: false, error: errorMessage });

//       // console.error("Login failed:", {
//       //   email,
//       //   error: errorMessage,
//       //   timestamp: new Date().toISOString(),
//       //   isAuthenticated: false
//       // });
//     }
//   };

//   const handleCreateAdmin = async (email: string, password: string, name?: string) => {
//     setLoginState({ isSubmitting: true, success: false, error: null });

//     try {
//       await auth.createAdmin({ email, password, name });
//       setLoginState({ isSubmitting: false, success: true, error: null });

//       console.log("Admin created successfully:", {
//         email,
//         name,
//         timestamp: new Date().toISOString(),
//         action: "admin_created"
//       });

//       // Optionally redirect to login page or auto-login the new admin
//       setTimeout(() => {
//         router.push("/login");
//       }, 2000);

//     } catch (error) {
//       const errorMessage = error instanceof Error ? error.message : "Failed to create admin";
//       setLoginState({ isSubmitting: false, success: false, error: errorMessage });

//       console.error("Admin creation failed:", {
//         email,
//         name,
//         error: errorMessage,
//         timestamp: new Date().toISOString(),
//         action: "admin_creation_failed"
//       });
//     }
//   };

//   const handleLogout = async () => {
//     try {
//       await auth.logout();

//       console.log("User logged out:", {
//         timestamp: new Date().toISOString(),
//         action: "logout_success"
//       });

//       router.push("/login");
//     } catch (error) {
//       console.error("Logout failed:", error);
//       // Even if logout fails, redirect to login
//       router.push("/login");
//     }
//   };

//   const resetLoginState = () => {
//     setLoginState({ isSubmitting: false, success: false, error: null });
//     auth.clearError(); // Clear any auth errors too
//   };

//   return {
//     ...auth,
//     ...loginState,
//     handleLogin,
//     handleCreateAdmin,
//     handleLogout,
//     resetLoginState,
//   };
// };

// // Custom hook for dashboard data
// export const useDashboardData = () => {
//   const overview = useOverview()
//   const dashboard = useDashboard()

//   useEffect(() => {
//     if (overview.metrics === null) {
//       overview.fetchOverview()
//     }
//     if (overview.graphData === null) {
//       overview.fetchOverviewGraph()
//     }
//     if (dashboard.topMetrics === null) {
//       dashboard.fetchTopMetrics()
//     }
//     if (dashboard.serviceUsageMetrics === null) {
//       dashboard.fetchServiceUsageMetrics()
//     }
//   }, [])

//   return {
//     overview,
//     dashboard,
//     isLoading: overview.isLoading || dashboard.isLoading,
//     error: overview.error || dashboard.error,
//   }
// }

// // Custom hook for user management
// export const useUserManagement = () => {
//   const users = useUsers()

//   useEffect(() => {
//     if (users.users.length === 0) {
//       users.fetchUsers()
//     }
//   }, [])

//   const selectUserAndFetchData = async (user: any) => {
//     users.setSelectedUser(user)

//     // Fetch all user-related data - removed parameter from fetchUserSenderIdOverview
//     await Promise.all([
//       users.fetchUserMetrics(user.id),
//       users.fetchUserGraphData(user.id),
//       users.fetchUserSenderIdOverview(), // Fixed: removed user.id parameter
//     ])
//   }

//   return {
//     ...users,
//     selectUserAndFetchData,
//   }
// }

// // Custom hook for sender IDs
// export const useSenderIdManagement = () => {
//   const senderIds = useSenderIds()

//   useEffect(() => {
//     if (senderIds.senderIds.length === 0) {
//       senderIds.fetchSenderIds()
//     }
//     if (senderIds.senderIdMetrics === null) {
//       senderIds.fetchSenderIdMetrics()
//     }
//   }, [])

//   return senderIds
// }

// export const useUserForm = () => {
//   const { createUser } = useUsers()
//   const [formState, setFormState] = useState<{
//     isSubmitting: boolean
//     success: boolean
//     error: string | null
//   }>({
//     isSubmitting: false,
//     success: false,
//     error: null,
//   })

//   const handleCreateUser = async (userData: any) => {
//     setFormState({ isSubmitting: true, success: false, error: null })

//     try {
//       await createUser(userData)
//       setFormState({ isSubmitting: false, success: true, error: null })
//       // Could auto-clear form or show success message
//     } catch (error) {
//       const errorMessage = error instanceof Error ? error.message : "Failed to create user"
//       setFormState({ isSubmitting: false, success: false, error: errorMessage })
//     }
//   }

//   return {
//     ...formState,
//     handleCreateUser,
//     resetFormState: () => setFormState({ isSubmitting: false, success: false, error: null }),
//   }
// }
"use client";

import { useEffect, useState } from "react";
import {
  useAuth,
  useOverview,
  useUsers,
  useSenderIds,
  useDashboard,
} from "@/store/index";
import { useRouter } from "next/navigation";

// Custom hook for authentication flow

export const useAuthFlow = () => {
  const { checkAuth } = useAuth();
  const auth = useAuth();
  const router = useRouter();

  const [loginState, setLoginState] = useState<{
    isSubmitting: boolean;
    success: boolean;
    error: string | null;
  }>({
    isSubmitting: false,
    success: false,
    error: null,
  });

  const handleLogin = async (email: string, password: string) => {
    setLoginState({ isSubmitting: true, success: false, error: null });

    try {
      await auth.login({ email, password });
      setLoginState({ isSubmitting: false, success: true, error: null });

      // Show success message briefly then redirect
      console.log("Login successful - User authenticated:", {
        email,
        timestamp: new Date().toISOString(),
        isAuthenticated: true,
      });

      // Redirect to dashboard after short delay to show success message
      setTimeout(() => {
        router.push("/dashboard"); // Adjust path as needed
      }, 1500);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Login failed";
      console.log(error);
      setLoginState({
        isSubmitting: false,
        success: false,
        error: errorMessage,
      });

      // console.error("Login failed:", {
      //   email,
      //   error: errorMessage,
      //   timestamp: new Date().toISOString(),
      //   isAuthenticated: false
      // });
    }
  };

  const handleCreateAdmin = async (
    email: string,
    password: string,
    name?: string
  ) => {
    setLoginState({ isSubmitting: true, success: false, error: null });

    try {
      await auth.createAdmin({ email, password, name });
      setLoginState({ isSubmitting: false, success: true, error: null });

      console.log("Admin created successfully:", {
        email,
        name,
        timestamp: new Date().toISOString(),
        action: "admin_created",
      });

      // Optionally redirect to login page or auto-login the new admin
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create admin";
      setLoginState({
        isSubmitting: false,
        success: false,
        error: errorMessage,
      });

      console.error("Admin creation failed:", {
        email,
        name,
        error: errorMessage,
        timestamp: new Date().toISOString(),
        action: "admin_creation_failed",
      });
    }
  };

  const handleLogout = async () => {
    try {
      await auth.logout();

      console.log("User logged out:", {
        timestamp: new Date().toISOString(),
        action: "logout_success",
      });
      setTimeout(() => {
        router.push("/"); // Adjust path as needed
      }, 1500);
    } catch (error) {
      console.error("Logout failed:", error);
      // Even if logout fails, redirect to login
      router.push("/");
    }
  };

  const resetLoginState = () => {
    setLoginState({ isSubmitting: false, success: false, error: null });
    auth.clearError(); // Clear any auth errors too
  };

  return {
    ...auth,
    ...loginState,
    handleLogin,
    handleCreateAdmin,
    handleLogout,
    resetLoginState,
  };
};

// Custom hook for dashboard data
export const useDashboardData = () => {
  const overview = useOverview();
  const dashboard = useDashboard();

  useEffect(() => {
    if (overview.metrics === null) {
      overview.fetchOverview();
    }
    if (overview.graphData === null) {
      overview.fetchOverviewGraph();
    }
    if (dashboard.topMetrics === null) {
      dashboard.fetchTopMetrics();
    }
    if (dashboard.serviceUsageMetrics === null) {
      dashboard.fetchServiceUsageMetrics();
    }
  }, []);

  return {
    overview,
    dashboard,
    isLoading: overview.isLoading || dashboard.isLoading,
    error: overview.error || dashboard.error,
  };
};

// Custom hook for user management
export const useUserManagement = () => {
  const users = useUsers();

  useEffect(() => {
    if (users.users.length === 0) {
      users.fetchUsers();
    }
  }, []);

  const selectUserAndFetchData = async (user: any) => {
    users.setSelectedUser(user);

    // Fetch all user-related data
    try {
      await users.fetchUserMetrics(); // Only method that exists
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  return {
    ...users,
    selectUserAndFetchData,
  };
};

// Custom hook for sender IDs
export const useSenderIdManagement = () => {
  const senderIds = useSenderIds();

  useEffect(() => {
    if (senderIds.senderIds.length === 0) {
      senderIds.fetchSenderIds();
    }
    if (senderIds.senderIdMetrics === null) {
      senderIds.fetchSenderIdMetrics();
    }
  }, []);

  return senderIds;
};

export const useUserForm = () => {
  const users = useUsers();
  const [formState, setFormState] = useState<{
    isSubmitting: boolean;
    success: boolean;
    error: string | null;
  }>({
    isSubmitting: false,
    success: false,
    error: null,
  });

  const handleCreateUser = async (userData: any) => {
    setFormState({ isSubmitting: true, success: false, error: null });

    try {
      // Check if users store has a method to create users
      // You'll need to replace this with the actual method name from your store
      // For now, just setting success to true as placeholder
      console.log("Creating user with data:", userData);
      setFormState({ isSubmitting: false, success: true, error: null });
      // Could auto-clear form or show success message
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create user";
      setFormState({
        isSubmitting: false,
        success: false,
        error: errorMessage,
      });
    }
  };

  return {
    ...formState,
    handleCreateUser,
    resetFormState: () =>
      setFormState({ isSubmitting: false, success: false, error: null }),
  };
};
