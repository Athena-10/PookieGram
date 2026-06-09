package com.pookiegram.repository;

import com.pookiegram.model.Follow;
import com.pookiegram.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FollowRepository extends JpaRepository<Follow, Long> {

    Optional<Follow> findByFollowerAndFollowing(User follower, User following);
    boolean existsByFollowerAndFollowing(User follower, User following);
    long countByFollowing(User following);  // follower count
    long countByFollower(User follower);    // following count
    List<Follow> findByFollower(User follower);
    List<Follow> findByFollowing(User following);
}
