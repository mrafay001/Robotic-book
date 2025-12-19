---
sidebar_position: 4
title: Navigation 2 and Motion Planning
description: Understanding Navigation 2 and motion planning for humanoid robots using Isaac
keywords: [Navigation 2, Nav2, Motion Planning, Path Planning, Humanoid Navigation, Isaac Navigation]
---

# Navigation 2 and Motion Planning

Navigation 2 (Nav2) is the standard navigation stack for ROS 2, providing comprehensive path planning, motion control, and navigation capabilities. When combined with NVIDIA Isaac, it enables sophisticated navigation and motion planning for humanoid robots, allowing them to operate effectively in complex environments.

## Navigation 2 Architecture

### Nav2 System Overview

Navigation 2 consists of several interconnected components:

- **Navigation Server**: Main orchestration node
- **Planners**: Global and local path planners
- **Controllers**: Trajectory controllers
- **Recovery Behaviors**: Failure recovery strategies
- **Behaviors**: Action clients for navigation tasks

```python
# Example Nav2 server configuration
import rclpy
from rclpy.node import Node
from nav2_msgs.action import NavigateToPose
from rclpy.action import ActionServer, GoalResponse, CancelResponse
from geometry_msgs.msg import PoseStamped
import threading

class IsaacNav2Server(Node):
    def __init__(self):
        super().__init__('isaac_nav2_server')

        # Navigation action server
        self._action_server = ActionServer(
            self,
            NavigateToPose,
            'navigate_to_pose',
            self.execute_callback,
            goal_callback=self.goal_callback,
            cancel_callback=self.cancel_callback
        )

        # Navigation components
        self.global_planner = None
        self.local_planner = None
        self.controller = None
        self.recovery_system = None

        # Robot state
        self.current_pose = None
        self.goal_pose = None
        self.is_navigating = False

    def goal_callback(self, goal_request):
        """Accept or reject navigation goal"""
        self.get_logger().info('Received navigation goal')
        return GoalResponse.ACCEPT

    def cancel_callback(self, goal_handle):
        """Accept or reject cancellation request"""
        self.get_logger().info('Received cancel navigation request')
        return CancelResponse.ACCEPT

    def execute_callback(self, goal_handle):
        """Execute navigation to goal pose"""
        self.get_logger().info('Executing navigation goal')

        goal_pose = goal_request.pose
        self.goal_pose = goal_pose

        # Create feedback and result messages
        feedback_msg = NavigateToPose.Feedback()
        result_msg = NavigateToPose.Result()

        try:
            # Plan path to goal
            path = self.plan_path_to_goal(goal_pose)
            if not path:
                result_msg.error_code = 1
                result_msg.error_description = "Failed to plan path"
                goal_handle.succeed()
                return result_msg

            # Execute navigation along path
            success = self.execute_navigation(path, feedback_msg, goal_handle)

            if success:
                result_msg.error_code = 0
                goal_handle.succeed()
            else:
                result_msg.error_code = 2
                result_msg.error_description = "Navigation failed"
                goal_handle.abort()

        except Exception as e:
            self.get_logger().error(f'Navigation error: {e}')
            result_msg.error_code = 3
            result_msg.error_description = str(e)
            goal_handle.abort()

        return result_msg

    def plan_path_to_goal(self, goal_pose):
        """Plan path from current position to goal"""
        # This would use Nav2's global planner
        # For humanoid robots, this needs to consider:
        # - Legged locomotion constraints
        # - Step height limitations
        # - Balance requirements
        pass

    def execute_navigation(self, path, feedback_msg, goal_handle):
        """Execute navigation along planned path"""
        # This would use Nav2's local planner and controller
        # For humanoid robots, this needs to:
        # - Generate stable walking gaits
        # - Maintain balance during motion
        # - Handle dynamic obstacles
        pass
```

### Global and Local Planners

```python
# Example planner implementations for humanoid navigation
import rclpy
from rclpy.node import Node
from nav_msgs.msg import Path
from geometry_msgs.msg import PoseStamped, Point
from sensor_msgs.msg import LaserScan, PointCloud2
from std_msgs.msg import Header
import numpy as np
from scipy.spatial import KDTree

class IsaacGlobalPlanner(Node):
    def __init__(self):
        super().__init__('isaac_global_planner')

        # Subscriptions
        self.map_sub = self.create_subscription(
            OccupancyGrid,
            '/map',
            self.map_callback,
            10
        )

        self.costmap_sub = self.create_subscription(
            OccupancyGrid,
            '/global_costmap/costmap',
            self.costmap_callback,
            10
        )

        # Publishers
        self.plan_pub = self.create_publisher(
            Path,
            '/global_plan',
            10
        )

        # Planning parameters
        self.map_data = None
        self.costmap_data = None
        self.planner_type = 'hybrid_astar'  # Suitable for humanoid robots
        self.step_size = 0.1  # Meters per step
        self.turn_radius = 0.5  # Minimum turning radius

    def map_callback(self, msg):
        self.map_data = msg
        self.get_logger().info('Received map for global planning')

    def costmap_callback(self, msg):
        self.costmap_data = msg

    def plan_path(self, start_pose, goal_pose):
        """Plan path considering humanoid constraints"""
        if not self.map_data or not self.costmap_data:
            return None

        # Convert poses to map coordinates
        start_coords = self.world_to_map(start_pose.pose.position)
        goal_coords = self.world_to_map(goal_pose.pose.position)

        # Plan path using algorithm suitable for humanoid robots
        path = self.humanoid_aware_planning(start_coords, goal_coords)

        if path:
            # Convert to ROS Path message
            path_msg = self.create_path_message(path)
            self.plan_pub.publish(path_msg)
            return path_msg

        return None

    def humanoid_aware_planning(self, start, goal):
        """Plan path considering humanoid robot constraints"""
        # For humanoid robots, consider:
        # - Step height limitations
        # - Slope constraints
        # - Balance requirements
        # - Obstacle clearance for legs

        # Use A* or Dijkstra with custom cost function
        # that penalizes areas unsuitable for humanoid locomotion
        from queue import PriorityQueue

        # Priority queue for A* algorithm
        frontier = PriorityQueue()
        frontier.put((0, start))

        came_from = {start: None}
        cost_so_far = {start: 0}

        while not frontier.empty():
            current = frontier.get()[1]

            if current == goal:
                break

            for next_node in self.get_neighbors(current):
                new_cost = cost_so_far[current] + self.humanoid_cost(current, next_node)

                if next_node not in cost_so_far or new_cost < cost_so_far[next_node]:
                    cost_so_far[next_node] = new_cost
                    priority = new_cost + self.heuristic(next_node, goal)
                    frontier.put((priority, next_node))
                    came_from[next_node] = current

        # Reconstruct path
        path = []
        current = goal
        while current != start:
            path.append(current)
            current = came_from[current]
        path.append(start)
        path.reverse()

        return path

    def humanoid_cost(self, from_node, to_node):
        """Calculate cost considering humanoid constraints"""
        # Base cost (Euclidean distance)
        base_cost = np.sqrt((to_node[0] - from_node[0])**2 + (to_node[1] - from_node[1])**2)

        # Additional costs for humanoid-unfriendly areas
        humanoid_penalty = 0.0

        # Check for steep slopes
        slope_penalty = self.calculate_slope_penalty(from_node, to_node)
        humanoid_penalty += slope_penalty

        # Check for step height limitations
        step_penalty = self.calculate_step_penalty(from_node, to_node)
        humanoid_penalty += step_penalty

        # Check for narrow passages (too tight for humanoid)
        clearance_penalty = self.calculate_clearance_penalty(to_node)
        humanoid_penalty += clearance_penalty

        return base_cost + humanoid_penalty

    def calculate_slope_penalty(self, from_node, to_node):
        """Penalize steep slopes for humanoid robots"""
        # Calculate slope between nodes
        # Humanoid robots have limitations on maximum slope they can handle
        slope_threshold = 0.3  # 30% slope
        height_diff = abs(to_node[2] - from_node[2]) if len(from_node) > 2 else 0
        distance = np.sqrt((to_node[0] - from_node[0])**2 + (to_node[1] - from_node[1])**2)

        if distance > 0:
            slope = height_diff / distance
            if slope > slope_threshold:
                return (slope - slope_threshold) * 100  # High penalty for steep slopes

        return 0.0

    def calculate_step_penalty(self, from_node, to_node):
        """Penalize large step height differences"""
        # Humanoid robots have limitations on step height
        max_step_height = 0.2  # 20cm maximum step height
        height_diff = abs(to_node[2] - from_node[2]) if len(from_node) > 2 else 0

        if height_diff > max_step_height:
            return (height_diff - max_step_height) * 50  # Penalty for exceeding step limit

        return 0.0

    def calculate_clearance_penalty(self, node):
        """Penalize areas with insufficient clearance"""
        # Check if there's enough space for humanoid robot to pass
        robot_width = 0.6  # 60cm wide humanoid
        clearance_threshold = robot_width / 2

        # Check nearby obstacles
        nearby_cost = self.get_costmap_value(node)
        if nearby_cost > 50:  # High cost area
            return nearby_cost * 0.1

        return 0.0

    def get_neighbors(self, node):
        """Get valid neighboring nodes for humanoid robot"""
        # Consider humanoid movement constraints
        neighbors = []
        for dx in [-1, 0, 1]:
            for dy in [-1, 0, 1]:
                if dx == 0 and dy == 0:
                    continue  # Skip current node

                neighbor = (node[0] + dx, node[1] + dy)
                if self.is_valid_node(neighbor):
                    neighbors.append(neighbor)

        return neighbors

    def is_valid_node(self, node):
        """Check if node is valid for humanoid robot"""
        # Check map bounds
        if (node[0] < 0 or node[0] >= self.map_data.info.width or
            node[1] < 0 or node[1] >= self.map_data.info.height):
            return False

        # Check if cell is occupied
        map_index = node[1] * self.map_data.info.width + node[0]
        if self.map_data.data[map_index] > 50:  # Occupied threshold
            return False

        return True

    def world_to_map(self, point):
        """Convert world coordinates to map coordinates"""
        map_x = int((point.x - self.map_data.info.origin.position.x) / self.map_data.info.resolution)
        map_y = int((point.y - self.map_data.info.origin.position.y) / self.map_data.info.resolution)
        return (map_x, map_y)

    def create_path_message(self, path):
        """Create ROS Path message from coordinate list"""
        path_msg = Path()
        path_msg.header.stamp = self.get_clock().now().to_msg()
        path_msg.header.frame_id = "map"

        for coord in path:
            pose = PoseStamped()
            pose.header.stamp = self.get_clock().now().to_msg()
            pose.header.frame_id = "map"

            # Convert map coordinates back to world coordinates
            world_x = coord[0] * self.map_data.info.resolution + self.map_data.info.origin.position.x
            world_y = coord[1] * self.map_data.info.resolution + self.map_data.info.origin.position.y

            pose.pose.position.x = world_x
            pose.pose.position.y = world_y
            pose.pose.position.z = 0.0

            # Simple orientation (could be improved)
            pose.pose.orientation.w = 1.0

            path_msg.poses.append(pose)

        return path_msg
```

### Local Planner and Controller

```python
# Example local planner for humanoid navigation
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist, PoseStamped
from nav_msgs.msg import Path, Odometry
from sensor_msgs.msg import LaserScan, PointCloud2
from visualization_msgs.msg import MarkerArray
import numpy as np
from scipy.spatial.transform import Rotation as R

class IsaacLocalPlanner(Node):
    def __init__(self):
        super().__init__('isaac_local_planner')

        # Subscriptions
        self.global_plan_sub = self.create_subscription(
            Path,
            '/global_plan',
            self.global_plan_callback,
            10
        )

        self.odom_sub = self.create_subscription(
            Odometry,
            '/odom',
            self.odom_callback,
            10
        )

        self.scan_sub = self.create_subscription(
            LaserScan,
            '/scan',
            self.scan_callback,
            10
        )

        self.costmap_sub = self.create_subscription(
            OccupancyGrid,
            '/local_costmap/costmap',
            self.local_costmap_callback,
            10
        )

        # Publishers
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)
        self.local_plan_pub = self.create_publisher(Path, '/local_plan', 10)
        self.velocity_markers_pub = self.create_publisher(MarkerArray, '/velocity_markers', 10)

        # Robot state
        self.current_pose = None
        self.current_velocity = None
        self.global_plan = None
        self.scan_data = None
        self.local_costmap = None

        # Navigation parameters
        self.linear_vel_max = 0.5  # m/s
        self.angular_vel_max = 0.5  # rad/s
        self.lookahead_distance = 1.0  # meters
        self.controller_frequency = 10.0  # Hz

        # Timer for control loop
        self.control_timer = self.create_timer(
            1.0/self.controller_frequency,
            self.control_loop
        )

    def global_plan_callback(self, msg):
        self.global_plan = msg
        self.get_logger().info(f'Received global plan with {len(msg.poses)} waypoints')

    def odom_callback(self, msg):
        self.current_pose = msg.pose.pose
        self.current_velocity = msg.twist.twist

    def scan_callback(self, msg):
        self.scan_data = msg

    def local_costmap_callback(self, msg):
        self.local_costmap = msg

    def control_loop(self):
        """Main control loop for local navigation"""
        if (self.current_pose is None or
            self.global_plan is None or
            self.scan_data is None):
            return

        # Get next waypoint based on current position
        next_waypoint = self.get_next_waypoint()
        if next_waypoint is None:
            # Reached goal
            self.stop_robot()
            return

        # Calculate velocity commands
        cmd_vel = self.calculate_velocity_command(next_waypoint)

        # Check for obstacles
        if self.detect_obstacles():
            cmd_vel = self.avoid_obstacles(cmd_vel)

        # Publish velocity command
        self.cmd_vel_pub.publish(cmd_vel)

        # Publish local plan for visualization
        self.publish_local_plan(cmd_vel)

    def get_next_waypoint(self):
        """Find next waypoint on global plan"""
        if not self.global_plan or not self.current_pose:
            return None

        current_pos = np.array([
            self.current_pose.position.x,
            self.current_pose.position.y
        ])

        # Find closest point on global plan
        closest_idx = 0
        min_dist = float('inf')

        for i, pose in enumerate(self.global_plan.poses):
            plan_pos = np.array([pose.pose.position.x, pose.pose.position.y])
            dist = np.linalg.norm(current_pos - plan_pos)
            if dist < min_dist:
                min_dist = dist
                closest_idx = i

        # Look ahead on the plan
        look_ahead_idx = min(closest_idx + 10, len(self.global_plan.poses) - 1)
        look_ahead_pose = self.global_plan.poses[look_ahead_idx]

        return look_ahead_pose.pose

    def calculate_velocity_command(self, target_pose):
        """Calculate velocity command to reach target pose"""
        cmd_vel = Twist()

        if not self.current_pose:
            return cmd_vel

        # Calculate error
        error_x = target_pose.position.x - self.current_pose.position.x
        error_y = target_pose.position.y - self.current_pose.position.y

        # Calculate distance and angle to target
        distance = np.sqrt(error_x**2 + error_y**2)
        target_angle = np.arctan2(error_y, error_x)

        # Current robot orientation
        current_yaw = self.quaternion_to_yaw(self.current_pose.orientation)

        # Angle error
        angle_error = target_angle - current_yaw
        # Normalize angle to [-π, π]
        angle_error = ((angle_error + np.pi) % (2 * np.pi)) - np.pi

        # PID-like control
        linear_kp = 0.5
        angular_kp = 1.0

        # Calculate velocities
        linear_vel = min(linear_kp * distance, self.linear_vel_max)
        angular_vel = min(angular_kp * angle_error, self.angular_vel_max)

        cmd_vel.linear.x = linear_vel
        cmd_vel.angular.z = angular_vel

        return cmd_vel

    def quaternion_to_yaw(self, quaternion):
        """Convert quaternion to yaw angle"""
        siny_cosp = 2 * (quaternion.w * quaternion.z + quaternion.x * quaternion.y)
        cosy_cosp = 1 - 2 * (quaternion.y * quaternion.y + quaternion.z * quaternion.z)
        return np.arctan2(siny_cosp, cosy_cosp)

    def detect_obstacles(self):
        """Detect obstacles in front of robot"""
        if not self.scan_data:
            return False

        # Check forward-facing laser readings
        front_scan_start = len(self.scan_data.ranges) // 2 - 10
        front_scan_end = len(self.scan_data.ranges) // 2 + 10

        for i in range(front_scan_start, front_scan_end):
            if i < len(self.scan_data.ranges):
                range_val = self.scan_data.ranges[i]
                if 0 < range_val < 0.5:  # Obstacle within 50cm
                    return True

        return False

    def avoid_obstacles(self, cmd_vel):
        """Modify velocity command to avoid obstacles"""
        # Simple obstacle avoidance
        # In practice, this would use more sophisticated algorithms
        cmd_vel.linear.x = 0.0  # Stop forward motion
        cmd_vel.angular.z = 0.3  # Turn away from obstacle
        return cmd_vel

    def stop_robot(self):
        """Stop the robot"""
        cmd_vel = Twist()
        self.cmd_vel_pub.publish(cmd_vel)

    def publish_local_plan(self, cmd_vel):
        """Publish local plan for visualization"""
        # Create simple local plan based on current command
        local_plan = Path()
        local_plan.header.stamp = self.get_clock().now().to_msg()
        local_plan.header.frame_id = "odom"

        if self.current_pose:
            # Create a few poses showing the intended path
            for i in range(5):
                pose_stamped = PoseStamped()
                pose_stamped.header.stamp = self.get_clock().now().to_msg()
                pose_stamped.header.frame_id = "odom"

                # Extrapolate based on current command
                dt = i * 0.5  # 0.5 second intervals
                pose_stamped.pose.position.x = self.current_pose.position.x + cmd_vel.linear.x * dt
                pose_stamped.pose.position.y = self.current_pose.position.y + cmd_vel.linear.y * dt

                local_plan.poses.append(pose_stamped)

            self.local_plan_pub.publish(local_plan)
```

## Isaac Navigation Integration

### Isaac Navigation Stack

```python
# Isaac Navigation integration example
import rclpy
from rclpy.node import Node
from nav2_msgs.action import NavigateToPose, FollowPath, ComputePathToPose
from rclpy.action import ActionClient
from geometry_msgs.msg import PoseStamped
from nav_msgs.msg import Path
from sensor_msgs.msg import Image, LaserScan
import numpy as np

class IsaacNavigationManager(Node):
    def __init__(self):
        super().__init__('isaac_navigation_manager')

        # Navigation action clients
        self.nav_to_pose_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')
        self.follow_path_client = ActionClient(self, FollowPath, 'follow_path')
        self.compute_path_client = ActionClient(self, ComputePathToPose, 'compute_path_to_pose')

        # Sensor subscriptions for Isaac-enhanced navigation
        self.depth_sub = self.create_subscription(
            Image,
            '/depth_camera/image_raw',
            self.depth_callback,
            10
        )

        self.lidar_sub = self.create_subscription(
            LaserScan,
            '/scan',
            self.lidar_callback,
            10
        )

        # Isaac perception integration
        self.isaac_perception_sub = self.create_subscription(
            Detection2DArray,
            '/isaac/detections',
            self.isaac_detections_callback,
            10
        )

        self.isaac_obstacles = []
        self.isaac_free_space = []

    def navigate_to_pose(self, x, y, theta):
        """Navigate to a specific pose using Isaac-enhanced navigation"""
        # Wait for navigation server
        self.nav_to_pose_client.wait_for_server()

        # Create goal message
        goal_msg = NavigateToPose.Goal()
        goal_msg.pose.header.frame_id = 'map'
        goal_msg.pose.pose.position.x = x
        goal_msg.pose.pose.position.y = y
        goal_msg.pose.pose.position.z = 0.0

        # Convert theta to quaternion
        import math
        goal_msg.pose.pose.orientation.z = math.sin(theta / 2.0)
        goal_msg.pose.pose.orientation.w = math.cos(theta / 2.0)

        # Send goal with Isaac-specific options
        goal_msg.behavior_tree_id = 'IsaacHumanoidBT'  # Custom behavior tree

        future = self.nav_to_pose_client.send_goal_async(goal_msg)
        return future

    def compute_path_to_pose(self, start_pose, goal_pose):
        """Compute path with Isaac perception integration"""
        self.compute_path_client.wait_for_server()

        goal_msg = ComputePathToPose.Goal()
        goal_msg.start = start_pose
        goal_msg.goal = goal_pose
        goal_msg.planner_id = 'IsaacGlobalPlanner'  # Use Isaac-aware planner

        # Add Isaac perception data as constraints
        goal_msg.use_start_from_service = False
        goal_msg.goal_checker_id = 'IsaacGoalChecker'

        future = self.compute_path_client.send_goal_async(goal_msg)
        return future

    def follow_path_with_isaac(self, path):
        """Follow a path using Isaac-enhanced local planning"""
        self.follow_path_client.wait_for_server()

        goal_msg = FollowPath.Goal()
        goal_msg.path = path
        goal_msg.controller_id = 'IsaacLocalController'  # Isaac-aware controller

        future = self.follow_path_client.send_goal_async(goal_msg)
        return future

    def depth_callback(self, msg):
        """Process depth data for 3D obstacle detection"""
        # Convert depth image to 3D point cloud
        # Use Isaac's optimized depth processing
        point_cloud = self.process_depth_image(msg)

        # Extract obstacles and free space
        obstacles, free_space = self.extract_obstacles_from_depth(point_cloud)

        # Update Isaac navigation awareness
        self.isaac_obstacles = obstacles
        self.isaac_free_space = free_space

    def lidar_callback(self, msg):
        """Process LIDAR data for obstacle detection"""
        # Process LIDAR data with Isaac optimization
        processed_scan = self.isaac_optimized_scan_processing(msg)

        # Update local costmap with Isaac processing
        self.update_local_costmap_with_isaac(processed_scan)

    def isaac_detections_callback(self, msg):
        """Process Isaac perception detections"""
        # Use Isaac's object detections for navigation planning
        for detection in msg.detections:
            if detection.results:
                # Extract object information
                object_class = detection.results[0].id
                confidence = detection.results[0].score

                # If it's a dynamic obstacle, plan accordingly
                if object_class in ['person', 'vehicle'] and confidence > 0.7:
                    self.handle_dynamic_obstacle(detection)

    def process_depth_image(self, depth_msg):
        """Process depth image using Isaac optimization"""
        # Isaac uses optimized CUDA kernels for depth processing
        # This is a simplified version
        import cv2
        import numpy as np

        # Convert ROS Image to OpenCV
        dtype = np.float32
        depth_image = np.frombuffer(depth_msg.data, dtype=dtype).reshape(
            depth_msg.height, depth_msg.width
        )

        # Filter out invalid depth values
        valid_depths = depth_image > 0
        valid_depths = valid_depths & (depth_image < 10.0)  # Max 10m

        # Convert to 3D points
        points_3d = self.depth_to_3d(depth_image, valid_depths)
        return points_3d

    def depth_to_3d(self, depth_image, valid_mask):
        """Convert depth image to 3D points"""
        # Get camera parameters
        # In practice, these would come from camera_info
        fx = 525.0  # Focal length x
        fy = 525.0  # Focal length y
        cx = 319.5  # Principal point x
        cy = 239.5  # Principal point y

        height, width = depth_image.shape
        x_coords, y_coords = np.meshgrid(np.arange(width), np.arange(height))

        # Apply valid mask
        x_valid = x_coords[valid_mask]
        y_valid = y_coords[valid_mask]
        z_valid = depth_image[valid_mask]

        # Convert to 3D coordinates
        x_3d = (x_valid - cx) * z_valid / fx
        y_3d = (y_valid - cy) * z_valid / fy

        points_3d = np.stack([x_3d, y_3d, z_valid], axis=1)
        return points_3d

    def extract_obstacles_from_depth(self, points_3d):
        """Extract obstacles and free space from 3D points"""
        obstacles = []
        free_space = []

        # Simple clustering to identify obstacles
        # In Isaac, this would use more sophisticated algorithms
        for point in points_3d:
            x, y, z = point
            if z < 2.0:  # Ground level obstacles
                obstacles.append((x, y, z))
            else:
                free_space.append((x, y, z))

        return obstacles, free_space

    def handle_dynamic_obstacle(self, detection):
        """Handle dynamic obstacle detected by Isaac perception"""
        # Update navigation behavior for dynamic obstacle
        # This might involve:
        # - Predicting obstacle trajectory
        # - Adjusting path planning
        # - Modifying safety margins
        pass

    def update_local_costmap_with_isaac(self, scan_data):
        """Update local costmap using Isaac-optimized processing"""
        # Isaac uses GPU-accelerated algorithms to update costmaps
        # This is more efficient than CPU-based approaches
        pass
```

## Humanoid-Specific Navigation

### Legged Locomotion Planning

```python
# Humanoid-specific navigation considering legged locomotion
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist, PoseStamped
from nav_msgs.msg import Path, OccupancyGrid
from sensor_msgs.msg import PointCloud2
import numpy as np
from scipy.spatial import KDTree

class HumanoidNavigationPlanner(Node):
    def __init__(self):
        super().__init__('humanoid_navigation_planner')

        # Subscriptions for 3D terrain analysis
        self.elevation_map_sub = self.create_subscription(
            PointCloud2,
            '/elevation_map',
            self.elevation_map_callback,
            10
        )

        self.footstep_plan_pub = self.create_publisher(
            Path,
            '/footstep_plan',
            10
        )

        # Terrain analysis
        self.elevation_data = None
        self.terrain_grid = None

        # Humanoid parameters
        self.step_length = 0.6  # Max step length
        self.step_height = 0.2  # Max step height
        self.foot_separation = 0.3  # Distance between feet
        self.max_slope = 0.3  # Maximum traversable slope

    def elevation_map_callback(self, msg):
        """Process 3D elevation map for humanoid navigation"""
        # Convert PointCloud2 to grid-based elevation map
        self.elevation_data = self.pointcloud_to_elevation_grid(msg)
        self.terrain_grid = self.create_terrain_analysis_grid(self.elevation_data)

    def plan_footsteps(self, start_pose, goal_pose):
        """Plan footstep sequence for humanoid robot"""
        if self.terrain_grid is None:
            return None

        # Convert poses to grid coordinates
        start_coords = self.world_to_grid(start_pose.position)
        goal_coords = self.world_to_grid(goal_pose.position)

        # Plan footsteps considering:
        # - Step length limitations
        # - Step height constraints
        # - Slope limitations
        # - Balance requirements

        footsteps = self.footstep_planning_algorithm(start_coords, goal_coords)
        return footsteps

    def footstep_planning_algorithm(self, start, goal):
        """Plan footsteps using humanoid-aware algorithm"""
        # Implement footstep planning algorithm
        # This could be based on:
        # - Footstep-centric A* search
        # - Preview control
        # - Model Predictive Control

        footsteps = []
        current_pos = start

        # Simple greedy approach for demonstration
        while not self.reached_goal(current_pos, goal):
            next_step = self.find_next_footstep(current_pos, goal)
            if next_step:
                footsteps.append(next_step)
                current_pos = next_step
            else:
                break  # No valid next step found

        return footsteps

    def find_next_footstep(self, current_pos, goal_pos):
        """Find next valid footstep position"""
        # Generate candidate positions around current position
        candidates = self.generate_footstep_candidates(current_pos)

        # Evaluate each candidate for validity
        best_candidate = None
        best_score = float('inf')

        for candidate in candidates:
            if self.is_valid_footstep(candidate):
                score = self.evaluate_footstep(candidate, goal_pos)
                if score < best_score:
                    best_score = score
                    best_candidate = candidate

        return best_candidate

    def generate_footstep_candidates(self, current_pos):
        """Generate potential footstep positions"""
        candidates = []

        # Generate positions in a grid around current position
        for dx in np.arange(-self.step_length, self.step_length + 0.1, 0.1):
            for dy in np.arange(-self.step_length, self.step_length + 0.1, 0.1):
                if np.sqrt(dx**2 + dy**2) <= self.step_length:
                    candidate = (current_pos[0] + dx, current_pos[1] + dy)
                    candidates.append(candidate)

        return candidates

    def is_valid_footstep(self, pos):
        """Check if position is valid for footstep"""
        if not self.terrain_grid:
            return False

        # Check if position is within map bounds
        if (pos[0] < 0 or pos[0] >= self.terrain_grid.shape[0] or
            pos[1] < 0 or pos[1] >= self.terrain_grid.shape[1]):
            return False

        # Check elevation constraints
        elevation = self.terrain_grid[pos[0], pos[1]]
        if elevation is None:
            return False

        # Check slope constraints
        slope = self.calculate_local_slope(pos)
        if slope > self.max_slope:
            return False

        # Check step height constraints (compared to previous step)
        # This would require tracking previous footstep

        return True

    def calculate_local_slope(self, pos):
        """Calculate slope at given position"""
        if not self.terrain_grid:
            return 0

        # Calculate slope using neighboring points
        neighbors = []
        for dx in [-1, 0, 1]:
            for dy in [-1, 0, 1]:
                if dx == 0 and dy == 0:
                    continue
                nx, ny = pos[0] + dx, pos[1] + dy
                if (0 <= nx < self.terrain_grid.shape[0] and
                    0 <= ny < self.terrain_grid.shape[1]):
                    neighbors.append(self.terrain_grid[nx, ny])

        if len(neighbors) < 2:
            return 0

        # Calculate maximum height difference
        center_height = self.terrain_grid[pos[0], pos[1]]
        max_diff = max(abs(h - center_height) for h in neighbors if h is not None)

        # Slope is height difference over distance (0.1m per grid cell)
        return max_diff / 0.1

    def evaluate_footstep(self, pos, goal_pos):
        """Evaluate footstep based on multiple criteria"""
        # Distance to goal (primary objective)
        dist_to_goal = np.sqrt((pos[0] - goal_pos[0])**2 + (pos[1] - goal_pos[1])**2)

        # Terrain difficulty
        terrain_penalty = 0
        if self.terrain_grid:
            slope = self.calculate_local_slope(pos)
            terrain_penalty = slope * 10  # Higher penalty for steeper slopes

        # Balance considerations
        balance_penalty = 0
        # This would consider the position relative to the robot's center of mass

        return dist_to_goal + terrain_penalty + balance_penalty

    def reached_goal(self, current_pos, goal_pos):
        """Check if goal has been reached"""
        distance = np.sqrt((current_pos[0] - goal_pos[0])**2 + (current_pos[1] - goal_pos[1])**2)
        return distance < 0.3  # 30cm tolerance

    def world_to_grid(self, position):
        """Convert world coordinates to grid coordinates"""
        # This would use map resolution and origin
        # Simplified for demonstration
        grid_x = int(position.x / 0.1)  # Assuming 0.1m resolution
        grid_y = int(position.y / 0.1)
        return (grid_x, grid_y)

    def pointcloud_to_elevation_grid(self, pointcloud_msg):
        """Convert PointCloud2 to elevation grid"""
        # This would process the point cloud and create a 2D elevation map
        # In practice, this would use optimized algorithms
        pass
```

## Motion Planning for Humanoid Robots

### Trajectory Generation

```python
# Motion planning and trajectory generation for humanoid robots
import rclpy
from rclpy.node import Node
from trajectory_msgs.msg import JointTrajectory, JointTrajectoryPoint
from sensor_msgs.msg import JointState
from geometry_msgs.msg import Twist
from std_msgs.msg import Float64MultiArray
import numpy as np
from scipy.interpolate import CubicSpline

class HumanoidTrajectoryPlanner(Node):
    def __init__(self):
        super().__init__('humanoid_trajectory_planner')

        # Joint command publisher
        self.joint_cmd_pub = self.create_publisher(
            JointTrajectory,
            '/joint_trajectory_controller/joint_trajectory',
            10
        )

        # Joint state subscription
        self.joint_state_sub = self.create_subscription(
            JointState,
            '/joint_states',
            self.joint_state_callback,
            10
        )

        # Velocity command subscription
        self.vel_cmd_sub = self.create_subscription(
            Twist,
            '/cmd_vel',
            self.velocity_cmd_callback,
            10
        )

        # Current joint states
        self.current_joint_positions = {}
        self.current_joint_velocities = {}

        # Robot parameters
        self.joint_names = [
            'left_hip_joint', 'left_knee_joint', 'left_ankle_joint',
            'right_hip_joint', 'right_knee_joint', 'right_ankle_joint',
            'left_shoulder_joint', 'left_elbow_joint',
            'right_shoulder_joint', 'right_elbow_joint'
        ]

    def joint_state_callback(self, msg):
        """Update current joint states"""
        for i, name in enumerate(msg.name):
            if i < len(msg.position):
                self.current_joint_positions[name] = msg.position[i]
            if i < len(msg.velocity):
                self.current_joint_velocities[name] = msg.velocity[i]

    def velocity_cmd_callback(self, msg):
        """Handle velocity commands and generate appropriate trajectories"""
        # Convert Cartesian velocity to joint trajectories
        # This involves inverse kinematics and gait generation
        joint_trajectory = self.generate_locomotion_trajectory(msg)

        if joint_trajectory:
            self.joint_cmd_pub.publish(joint_trajectory)

    def generate_locomotion_trajectory(self, cmd_vel):
        """Generate walking trajectory based on velocity command"""
        # Generate appropriate gait pattern based on commanded velocity
        if abs(cmd_vel.linear.x) > 0.01 or abs(cmd_vel.angular.z) > 0.01:
            # Generate walking trajectory
            trajectory = self.generate_walking_trajectory(cmd_vel)
        else:
            # Generate standing trajectory
            trajectory = self.generate_standing_trajectory()

        return trajectory

    def generate_walking_trajectory(self, cmd_vel):
        """Generate walking trajectory using predefined gait patterns"""
        # Define walking gait parameters
        step_frequency = 1.0  # steps per second
        step_length = cmd_vel.linear.x * 0.5  # adjust based on speed
        turn_rate = cmd_vel.angular.z

        # Generate trajectory points over time
        trajectory = JointTrajectory()
        trajectory.joint_names = self.joint_names

        # Generate trajectory with multiple points
        num_points = 20
        time_step = 0.05  # 20Hz control rate

        for i in range(num_points):
            time_from_start = i * time_step

            # Calculate joint positions for this time step
            # This would use inverse kinematics and gait pattern generation
            joint_positions = self.calculate_gait_positions(
                time_from_start, step_length, turn_rate
            )

            point = JointTrajectoryPoint()
            point.positions = joint_positions
            point.velocities = [0.0] * len(joint_positions)  # Simplified
            point.accelerations = [0.0] * len(joint_positions)  # Simplified
            point.time_from_start.sec = int(time_from_start)
            point.time_from_start.nanosec = int((time_from_start % 1) * 1e9)

            trajectory.points.append(point)

        return trajectory

    def calculate_gait_positions(self, time, step_length, turn_rate):
        """Calculate joint positions for walking gait"""
        # Simplified gait pattern calculation
        # In reality, this would use sophisticated inverse kinematics
        # and balance control algorithms

        positions = []

        # Left leg joints (hip, knee, ankle)
        left_hip = 0.1 * np.sin(2 * np.pi * time)  # Simple oscillation
        left_knee = 0.2 * np.sin(2 * np.pi * time + np.pi/2)
        left_ankle = 0.05 * np.sin(2 * np.pi * time)

        # Right leg joints (hip, knee, ankle)
        right_hip = 0.1 * np.sin(2 * np.pi * time + np.pi)  # Phase shifted
        right_knee = 0.2 * np.sin(2 * np.pi * time + 3*np.pi/2)
        right_ankle = 0.05 * np.sin(2 * np.pi * time + np.pi)

        # Arm joints for balance
        left_shoulder = -0.1 * np.sin(2 * np.pi * time)
        left_elbow = 0.05 * np.sin(2 * np.pi * time)
        right_shoulder = 0.1 * np.sin(2 * np.pi * time)
        right_elbow = -0.05 * np.sin(2 * np.pi * time)

        positions = [
            left_hip, left_knee, left_ankle,
            right_hip, right_knee, right_ankle,
            left_shoulder, left_elbow,
            right_shoulder, right_elbow
        ]

        return positions

    def generate_standing_trajectory(self):
        """Generate trajectory for standing position"""
        trajectory = JointTrajectory()
        trajectory.joint_names = self.joint_names

        # Return to neutral standing position
        neutral_positions = [0.0] * len(self.joint_names)

        point = JointTrajectoryPoint()
        point.positions = neutral_positions
        point.velocities = [0.0] * len(neutral_positions)
        point.accelerations = [0.0] * len(neutral_positions)
        point.time_from_start.sec = 0
        point.time_from_start.nanosec = 500000000  # 0.5 seconds

        trajectory.points.append(point)
        return trajectory

    def generate_reaching_trajectory(self, target_position, arm_joints):
        """Generate trajectory for arm reaching motion"""
        # Plan trajectory to reach target position
        # This would use inverse kinematics

        # Get current joint positions
        current_positions = []
        for joint in arm_joints:
            current_positions.append(self.current_joint_positions.get(joint, 0.0))

        # Calculate target joint positions using inverse kinematics
        target_joint_positions = self.inverse_kinematics(target_position)

        # Generate smooth trajectory between current and target positions
        trajectory = self.generate_smooth_trajectory(
            current_positions, target_joint_positions, arm_joints
        )

        return trajectory

    def inverse_kinematics(self, target_position):
        """Calculate joint angles for target end-effector position"""
        # Simplified inverse kinematics
        # In practice, this would use more sophisticated algorithms
        # like CCD, FABRIK, or numerical methods
        pass

    def generate_smooth_trajectory(self, start_pos, end_pos, joint_names):
        """Generate smooth trajectory between start and end positions"""
        trajectory = JointTrajectory()
        trajectory.joint_names = joint_names

        # Use cubic spline interpolation for smooth motion
        num_points = 10
        time_duration = 2.0  # 2 seconds for movement

        for i in range(num_points):
            t = i / (num_points - 1)  # Normalized time [0, 1]

            # Cubic interpolation
            blend = 3*t**2 - 2*t**3  # Smooth interpolation factor

            positions = []
            for j in range(len(start_pos)):
                pos = start_pos[j] + blend * (end_pos[j] - start_pos[j])
                positions.append(pos)

            point = JointTrajectoryPoint()
            point.positions = positions
            point.time_from_start.sec = int(t * time_duration)
            point.time_from_start.nanosec = int((t * time_duration % 1) * 1e9)

            trajectory.points.append(point)

        return trajectory
```

## Learning Outcomes for Instructors

### Module Learning Outcomes
By the end of this section, students will be able to:
- Understand Navigation 2 architecture and components
- Implement global and local planners for humanoid robots
- Integrate Isaac perception with navigation systems
- Generate motion trajectories for legged locomotion

### Assessment Guidelines
- **Knowledge Assessment**: Students explain Nav2 architecture and components
- **Application Assessment**: Students implement a navigation pipeline for humanoid robots
- **Integration Assessment**: Students integrate perception and navigation systems

### Curriculum Planning Resources
- **Prerequisites**: Basic understanding of ROS 2 navigation concepts
- **Duration**: 5-6 hours for complete understanding
- **Instructor Notes**: Provide access to navigation-capable robots for practical exercises

## Summary

**Topic**: Navigation 2 and Motion Planning
**Key Concepts**: Nav2 Architecture, Global/Local Planning, Humanoid Navigation, Trajectory Generation
**Navigation Components**: Planners, Controllers, Recovery Behaviors, Action Servers
**Motion Planning**: Legged Locomotion, Gait Generation, Inverse Kinematics
**Isaac Integration**: Perception Integration, 3D Navigation, Performance Optimization
**Learning Objectives**: Understand Nav2, Implement Planners, Integrate Systems, Generate Trajectories
**Target Audience**: Students learning navigation for humanoid robots
**Assessment Methods**: Knowledge, Application, and Integration assessments
**Duration**: 5-6 hours