import { User } from "../../modules/user/user.model";

export const userService = {
  // Update user's online status
  async updateOnlineStatus(userId: string, isOnline: boolean) {
    try {
      await User.findByIdAndUpdate(userId, {
        isOnline,
        lastSeen: new Date(),
      });
    } catch (error) {
      console.error("Error updating online status:", error);
    }
  },
};
