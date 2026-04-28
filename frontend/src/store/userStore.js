import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useUserStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoggedIn: false,

      login: (userData, token) => {
        set({
          user: userData,
          token,
          isLoggedIn: true
        });
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isLoggedIn: false
        });
      },

      updateUser: (userData) => {
        set({
          user: { ...get().user, ...userData }
        });
      },

      toggleFollow: (targetUserId, isFollowing) => {
        const { user } = get();
        if (!user) return;

        const updatedFollowing = isFollowing
          ? user.following.filter(id => id !== targetUserId)
          : [...user.following, targetUserId];

        const updatedFollowingCount = isFollowing
          ? user.followingCount - 1
          : user.followingCount + 1;

        set({
          user: {
            ...user,
            following: updatedFollowing,
            followingCount: updatedFollowingCount
          }
        });
      }
    }),
    {
      name: 'user-storage'
    }
  )
);

export default useUserStore;
