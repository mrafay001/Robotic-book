---
sidebar_position: 2
title: Humanoid Kinematics
description: Understanding forward and inverse kinematics for humanoid robot motion and control
keywords: [Humanoid Kinematics, Forward Kinematics, Inverse Kinematics, Robot Motion, Joint Control, Kinematic Chains]
---

# Humanoid Kinematics

Humanoid kinematics is fundamental to understanding and controlling the complex movements of humanoid robots. This involves the mathematical relationships between joint angles and end-effector positions, enabling precise control of limbs for locomotion, manipulation, and interaction tasks.

## Kinematic Fundamentals

### Forward Kinematics

Forward kinematics calculates the position and orientation of end-effectors given joint angles. For humanoid robots, this involves multiple kinematic chains for arms, legs, and torso.

```python
# Forward kinematics implementation for humanoid robots
import numpy as np
from scipy.spatial.transform import Rotation as R
import math

class HumanoidForwardKinematics:
    def __init__(self):
        # Define humanoid kinematic structure
        self.links = self.define_kinematic_structure()
        self.joint_limits = self.define_joint_limits()

    def define_kinematic_structure(self):
        """Define the kinematic structure of the humanoid robot"""
        # Example structure for a 28 DOF humanoid
        structure = {
            'torso': {
                'parent': 'base',
                'joint_type': 'fixed',
                'dh_params': [0, 0, 0.8, 0],  # a, alpha, d, theta
                'joint_limits': [-0.1, 0.1]
            },
            'left_hip': {
                'parent': 'base',
                'joint_type': 'revolute',
                'dh_params': [0, -math.pi/2, 0, 0],
                'joint_limits': [-1.57, 1.57]
            },
            'left_knee': {
                'parent': 'left_hip',
                'joint_type': 'revolute',
                'dh_params': [0, math.pi/2, -0.4, 0],
                'joint_limits': [0, 2.356]
            },
            'left_ankle': {
                'parent': 'left_knee',
                'joint_type': 'revolute',
                'dh_params': [0, -math.pi/2, -0.4, 0],
                'joint_limits': [-0.785, 0.785]
            },
            'right_hip': {
                'parent': 'base',
                'joint_type': 'revolute',
                'dh_params': [0, -math.pi/2, 0, 0],
                'joint_limits': [-1.57, 1.57]
            },
            'right_knee': {
                'parent': 'right_hip',
                'joint_type': 'revolute',
                'dh_params': [0, math.pi/2, -0.4, 0],
                'joint_limits': [0, 2.356]
            },
            'right_ankle': {
                'parent': 'right_knee',
                'joint_type': 'revolute',
                'dh_params': [0, -math.pi/2, -0.4, 0],
                'joint_limits': [-0.785, 0.785]
            },
            'left_shoulder': {
                'parent': 'torso',
                'joint_type': 'revolute',
                'dh_params': [0.1, 0, 0, 0],
                'joint_limits': [-1.57, 1.57]
            },
            'left_elbow': {
                'parent': 'left_shoulder',
                'joint_type': 'revolute',
                'dh_params': [0.3, 0, 0, 0],
                'joint_limits': [-2.0, 0]
            },
            'left_wrist': {
                'parent': 'left_elbow',
                'joint_type': 'revolute',
                'dh_params': [0.3, 0, 0, 0],
                'joint_limits': [-1.57, 1.57]
            },
            'right_shoulder': {
                'parent': 'torso',
                'joint_type': 'revolute',
                'dh_params': [-0.1, 0, 0, 0],
                'joint_limits': [-1.57, 1.57]
            },
            'right_elbow': {
                'parent': 'right_shoulder',
                'joint_type': 'revolute',
                'dh_params': [-0.3, 0, 0, 0],
                'joint_limits': [0, 2.0]
            },
            'right_wrist': {
                'parent': 'right_elbow',
                'joint_type': 'revolute',
                'dh_params': [-0.3, 0, 0, 0],
                'joint_limits': [-1.57, 1.57]
            }
        }
        return structure

    def define_joint_limits(self):
        """Define joint limits for safety"""
        limits = {}
        for joint_name, joint_info in self.links.items():
            limits[joint_name] = joint_info['joint_limits']
        return limits

    def dh_transform(self, a, alpha, d, theta):
        """Calculate Denavit-Hartenberg transformation matrix"""
        transform = np.array([
            [math.cos(theta), -math.sin(theta)*math.cos(alpha), math.sin(theta)*math.sin(alpha), a*math.cos(theta)],
            [math.sin(theta), math.cos(theta)*math.cos(alpha), -math.cos(theta)*math.sin(alpha), a*math.sin(theta)],
            [0, math.sin(alpha), math.cos(alpha), d],
            [0, 0, 0, 1]
        ])
        return transform

    def forward_kinematics(self, joint_angles, chain='left_arm'):
        """Calculate forward kinematics for a specific chain"""
        # Validate joint angles
        if not self.validate_joint_angles(joint_angles, chain):
            raise ValueError("Joint angles exceed limits")

        # Get chain links
        chain_links = self.get_chain_links(chain)

        # Initialize transformation matrix
        T = np.eye(4)

        # Calculate transformation through the chain
        for i, link_name in enumerate(chain_links):
            if link_name in self.links:
                dh_params = self.links[link_name]['dh_params'].copy()

                # Update theta for revolute joints
                if self.links[link_name]['joint_type'] == 'revolute':
                    dh_params[3] += joint_angles[i]  # Add joint angle to theta

                # Calculate link transformation
                link_transform = self.dh_transform(*dh_params)

                # Apply transformation
                T = T @ link_transform

        return T

    def get_chain_links(self, chain):
        """Get ordered list of links for a specific chain"""
        chains = {
            'left_arm': ['left_shoulder', 'left_elbow', 'left_wrist'],
            'right_arm': ['right_shoulder', 'right_elbow', 'right_wrist'],
            'left_leg': ['left_hip', 'left_knee', 'left_ankle'],
            'right_leg': ['right_hip', 'right_knee', 'right_ankle'],
            'head': ['neck']
        }
        return chains.get(chain, [])

    def validate_joint_angles(self, joint_angles, chain):
        """Validate joint angles against limits"""
        chain_links = self.get_chain_links(chain)

        for i, link_name in enumerate(chain_links):
            if i < len(joint_angles):
                angle = joint_angles[i]
                limits = self.joint_limits.get(link_name, [-np.pi, np.pi])

                if not (limits[0] <= angle <= limits[1]):
                    return False

        return True

    def calculate_end_effector_pose(self, joint_angles, chain='left_arm'):
        """Calculate the pose (position and orientation) of the end effector"""
        T = self.forward_kinematics(joint_angles, chain)

        # Extract position
        position = T[:3, 3]

        # Extract orientation (rotation matrix)
        rotation_matrix = T[:3, :3]

        # Convert to quaternion for easier handling
        rotation = R.from_matrix(rotation_matrix)
        quaternion = rotation.as_quat()  # [x, y, z, w]

        return {
            'position': position,
            'orientation': quaternion,
            'transform_matrix': T
        }

# Example usage
def example_forward_kinematics():
    fk = HumanoidForwardKinematics()

    # Example: Calculate left arm end-effector position
    joint_angles = [0.1, -1.0, 0.5]  # shoulder, elbow, wrist angles in radians
    pose = fk.calculate_end_effector_pose(joint_angles, 'left_arm')

    print(f"End-effector position: {pose['position']}")
    print(f"End-effector orientation: {pose['orientation']}")
```

### Inverse Kinematics

Inverse kinematics solves for joint angles given desired end-effector positions and orientations:

```python
# Inverse kinematics implementation
import numpy as np
from scipy.optimize import minimize
import math

class HumanoidInverseKinematics:
    def __init__(self):
        self.forward_kinematics = HumanoidForwardKinematics()
        self.chain_configs = self.define_chain_configurations()

    def define_chain_configurations(self):
        """Define typical configurations for different chains"""
        return {
            'left_arm': {
                'dof': 3,
                'default_angles': [0.0, -1.0, 0.0],
                'workspace_bounds': [(-0.5, 0.5), (-0.5, 0.5), (0.2, 1.0)]  # x, y, z bounds
            },
            'right_arm': {
                'dof': 3,
                'default_angles': [0.0, 1.0, 0.0],
                'workspace_bounds': [(-0.5, 0.5), (-0.5, 0.5), (0.2, 1.0)]
            },
            'left_leg': {
                'dof': 3,
                'default_angles': [0.0, 0.0, 0.0],
                'workspace_bounds': [(-0.1, 0.1), (-0.1, 0.1), (-0.8, -0.2)]
            },
            'right_leg': {
                'dof': 3,
                'default_angles': [0.0, 0.0, 0.0],
                'workspace_bounds': [(-0.1, 0.1), (-0.1, 0.1), (-0.8, -0.2)]
            }
        }

    def inverse_kinematics(self, target_pose, chain='left_arm', initial_guess=None):
        """
        Solve inverse kinematics for target pose
        target_pose: {'position': [x, y, z], 'orientation': [qx, qy, qz, qw]}
        """
        if initial_guess is None:
            initial_guess = self.chain_configs[chain]['default_angles']

        # Define objective function to minimize
        def objective(joint_angles):
            # Calculate current pose with given joint angles
            current_pose = self.forward_kinematics.calculate_end_effector_pose(
                joint_angles, chain
            )

            # Calculate position error
            pos_error = np.linalg.norm(
                np.array(target_pose['position']) - current_pose['position']
            )

            # Calculate orientation error (simplified)
            target_quat = np.array(target_pose['orientation'])
            current_quat = current_pose['orientation']

            # Quaternion difference (simplified)
            quat_diff = 1 - np.abs(np.dot(target_quat, current_quat))

            # Weighted sum of errors
            total_error = pos_error + 0.1 * quat_diff

            return total_error

        # Set joint limits
        bounds = []
        chain_links = self.forward_kinematics.get_chain_links(chain)
        for link_name in chain_links:
            bounds.append(self.forward_kinematics.joint_limits[link_name])

        # Solve optimization problem
        result = minimize(
            objective,
            initial_guess,
            method='L-BFGS-B',
            bounds=bounds,
            options={'maxiter': 1000, 'ftol': 1e-6}
        )

        if result.success:
            return {
                'joint_angles': result.x,
                'success': True,
                'error': result.fun,
                'message': 'IK solution found'
            }
        else:
            return {
                'joint_angles': initial_guess,
                'success': False,
                'error': float('inf'),
                'message': f"IK solution failed: {result.message}"
            }

    def jacobian_method_ik(self, target_pose, chain='left_arm', max_iterations=100, tolerance=1e-4):
        """Solve IK using Jacobian-based method"""
        # Start with initial guess
        joint_angles = np.array(self.chain_configs[chain]['default_angles'])

        for i in range(max_iterations):
            # Calculate current pose
            current_pose = self.forward_kinematics.calculate_end_effector_pose(
                joint_angles, chain
            )

            # Calculate error
            pos_error = np.array(target_pose['position']) - current_pose['position']

            # Check if within tolerance
            if np.linalg.norm(pos_error) < tolerance:
                return {
                    'joint_angles': joint_angles,
                    'success': True,
                    'iterations': i,
                    'error': np.linalg.norm(pos_error)
                }

            # Calculate Jacobian
            jacobian = self.calculate_jacobian(joint_angles, chain)

            # Calculate joint angle update using pseudo-inverse
            joint_delta = np.linalg.pinv(jacobian) @ pos_error
            joint_angles += joint_delta * 0.1  # Small step size for stability

            # Apply joint limits
            chain_links = self.forward_kinematics.get_chain_links(chain)
            for j, link_name in enumerate(chain_links):
                limits = self.forward_kinematics.joint_limits[link_name]
                joint_angles[j] = np.clip(joint_angles[j], limits[0], limits[1])

        return {
            'joint_angles': joint_angles,
            'success': False,
            'iterations': max_iterations,
            'error': np.linalg.norm(pos_error)
        }

    def calculate_jacobian(self, joint_angles, chain):
        """Calculate geometric Jacobian for the given chain"""
        # This is a simplified Jacobian calculation
        # In practice, this would use more sophisticated methods

        chain_links = self.forward_kinematics.get_chain_links(chain)
        n_joints = len(chain_links)

        # Initialize Jacobian (6xDOF: 3 for position, 3 for orientation)
        jacobian = np.zeros((6, n_joints))

        # Calculate each column of the Jacobian
        current_pose = self.forward_kinematics.calculate_end_effector_pose(
            joint_angles, chain
        )
        end_effector_pos = current_pose['position']

        for i in range(n_joints):
            # Perturb the joint angle slightly
            perturbed_angles = joint_angles.copy()
            perturbed_angles[i] += 0.001  # Small perturbation

            # Calculate new end-effector position
            new_pose = self.forward_kinematics.calculate_end_effector_pose(
                perturbed_angles, chain
            )
            new_pos = new_pose['position']

            # Calculate the change in position per joint angle change
            pos_change = (new_pos - end_effector_pos) / 0.001

            # Store in Jacobian
            jacobian[:3, i] = pos_change  # Position part

        return jacobian

    def solve_redundant_ik(self, target_pose, chain='left_arm', initial_guess=None):
        """Solve IK for redundant manipulators using null-space projection"""
        if initial_guess is None:
            initial_guess = self.chain_configs[chain]['default_angles']

        # For redundant systems, we can optimize for additional objectives
        # like avoiding joint limits or maintaining preferred configurations

        def objective_with_regularization(joint_angles):
            # Main IK objective
            current_pose = self.forward_kinematics.calculate_end_effector_pose(
                joint_angles, chain
            )
            pos_error = np.linalg.norm(
                np.array(target_pose['position']) - current_pose['position']
            )

            # Regularization term to avoid joint limits
            regularization = 0
            chain_links = self.forward_kinematics.get_chain_links(chain)
            for i, link_name in enumerate(chain_links):
                if i < len(joint_angles):
                    limits = self.forward_kinematics.joint_limits[link_name]
                    mid_range = (limits[0] + limits[1]) / 2
                    range_size = (limits[1] - limits[0]) / 2
                    deviation = abs(joint_angles[i] - mid_range) / range_size
                    regularization += deviation ** 2

            return pos_error + 0.01 * regularization

        # Set bounds
        bounds = []
        chain_links = self.forward_kinematics.get_chain_links(chain)
        for link_name in chain_links:
            bounds.append(self.forward_kinematics.joint_limits[link_name])

        # Solve
        result = minimize(
            objective_with_regularization,
            initial_guess,
            method='L-BFGS-B',
            bounds=bounds
        )

        return {
            'joint_angles': result.x if result.success else initial_guess,
            'success': result.success,
            'error': result.fun if result.success else float('inf')
        }

# Example usage
def example_inverse_kinematics():
    ik = HumanoidInverseKinematics()

    # Target pose for left hand
    target_pose = {
        'position': [0.3, 0.2, 0.8],  # x, y, z in meters
        'orientation': [0, 0, 0, 1]   # quaternion [x, y, z, w]
    }

    result = ik.inverse_kinematics(target_pose, 'left_arm')

    if result['success']:
        print(f"Found IK solution: {result['joint_angles']}")
        print(f"Position error: {result['error']}")
    else:
        print(f"IK failed: {result['message']}")
```

## Humanoid-Specific Kinematics

### Leg Kinematics for Locomotion

Humanoid leg kinematics is crucial for stable locomotion:

```python
# Leg kinematics for humanoid locomotion
class HumanoidLegKinematics:
    def __init__(self):
        self.leg_length = 0.8  # Total leg length (thigh + shin)
        self.thigh_length = 0.4
        self.shin_length = 0.4
        self.hip_offset = 0.1  # Lateral hip offset

    def leg_ik_3dof(self, foot_position, leg_type='left'):
        """
        Solve 3-DOF leg inverse kinematics (hip, knee, ankle)
        foot_position: [x, y, z] relative to hip
        """
        px, py, pz = foot_position

        # Account for hip offset
        if leg_type == 'left':
            py -= self.hip_offset
        else:  # right leg
            py += self.hip_offset

        # Solve for hip height (assuming simple sagittal plane motion for knee)
        # First, calculate the distance from hip to foot in x-z plane
        r = math.sqrt(px**2 + pz**2)

        # Check if position is reachable
        if r > self.thigh_length + self.shin_length:
            # Position is too far
            scale = (self.thigh_length + self.shin_length) / r
            px *= scale
            pz *= scale
            r = math.sqrt(px**2 + pz**2)

        if r < abs(self.thigh_length - self.shin_length):
            # Position is too close
            scale = abs(self.thigh_length - self.shin_length) / r
            px *= scale
            pz *= scale
            r = math.sqrt(px**2 + pz**2)

        # Solve knee angle using law of cosines
        cos_knee = (self.thigh_length**2 + self.shin_length**2 - r**2) / (2 * self.thigh_length * self.shin_length)
        cos_knee = max(-1, min(1, cos_knee))  # Clamp to valid range
        knee_angle = math.pi - math.acos(cos_knee)

        # Solve hip angle
        phi = math.atan2(pz, px)
        psi = math.acos((self.thigh_length**2 + r**2 - self.shin_length**2) / (2 * self.thigh_length * r))
        hip_angle = phi - psi

        # Solve ankle angle to maintain foot orientation
        ankle_angle = -hip_angle - knee_angle

        # Calculate hip abduction for lateral movement
        hip_abd = math.atan2(py, math.sqrt(px**2 + pz**2))

        return {
            'hip_yaw': 0.0,      # Assuming no yaw for basic model
            'hip_roll': hip_abd,
            'hip_pitch': hip_angle,
            'knee': knee_angle,
            'ankle_pitch': ankle_angle,
            'ankle_roll': -hip_abd  # Compensate for hip roll
        }

    def calculate_leg_jacobian(self, joint_angles):
        """Calculate leg Jacobian matrix"""
        # Extract joint angles
        hip_yaw, hip_roll, hip_pitch, knee, ankle_pitch, ankle_roll = joint_angles

        # Simplified Jacobian calculation
        # In practice, this would use more complex kinematic derivations
        jacobian = np.zeros((6, 6))  # 6x6 Jacobian for 6 DOF leg

        # This is a simplified representation
        # Full implementation would require detailed kinematic analysis
        jacobian[0, 2] = self.thigh_length * math.cos(hip_pitch)  # dx/d(hip_pitch)
        jacobian[1, 1] = self.hip_offset  # dy/d(hip_roll)
        jacobian[2, 2] = -self.thigh_length * math.sin(hip_pitch)  # dz/d(hip_pitch)

        return jacobian

    def leg_workspace_analysis(self, resolution=0.01):
        """Analyze the workspace of the leg"""
        workspace_points = []

        # Define joint angle ranges
        hip_pitch_range = (-1.0, 1.0)
        knee_range = (0.0, 2.5)
        ankle_range = (-0.5, 0.5)

        # Sample joint space
        hip_pitch_vals = np.arange(hip_pitch_range[0], hip_pitch_range[1], resolution*2)
        knee_vals = np.arange(knee_range[0], knee_range[1], resolution*2)
        ankle_vals = np.arange(ankle_range[0], ankle_range[1], resolution*2)

        for hip_pitch in hip_pitch_vals[::10]:  # Sample every 10th for efficiency
            for knee in knee_vals[::10]:
                for ankle in ankle_vals[::10]:
                    # Calculate foot position
                    joint_angles = [0, 0, hip_pitch, knee, ankle, 0]
                    foot_pos = self.forward_kinematics_leg(joint_angles)
                    workspace_points.append(foot_pos)

        return workspace_points

    def forward_kinematics_leg(self, joint_angles):
        """Forward kinematics for leg (simplified)"""
        # This would implement the full forward kinematics
        # For now, return a placeholder
        return [0, 0, 0]

    def balance_kinematics(self, com_position, support_foot_pos, swing_foot_pos=None):
        """
        Calculate kinematics for balance control
        com_position: center of mass position
        support_foot_pos: position of supporting foot
        swing_foot_pos: position of swinging foot (optional)
        """
        # Calculate required joint angles to maintain balance
        # This involves complex balance control algorithms

        balance_angles = {
            'left_leg': self.calculate_balance_leg_angles(com_position, support_foot_pos, 'left'),
            'right_leg': self.calculate_balance_leg_angles(com_position, support_foot_pos, 'right')
        }

        return balance_angles

    def calculate_balance_leg_angles(self, com_pos, support_pos, leg_type):
        """Calculate leg angles for balance"""
        # Simplified balance calculation
        # In practice, this would use ZMP (Zero Moment Point) or other balance theories
        com_x, com_y, com_z = com_pos
        support_x, support_y, support_z = support_pos

        # Calculate required adjustments based on COM position relative to support polygon
        x_error = com_x - support_x
        y_error = com_y - support_y

        # Return appropriate joint angles to correct balance
        # This is a simplified response
        return [0.0, 0.0, x_error*0.1, -x_error*0.2, -x_error*0.1, 0.0]

# Example usage
def example_leg_kinematics():
    leg_kin = HumanoidLegKinematics()

    # Target foot position (relative to hip)
    foot_pos = [0.1, 0.0, -0.7]  # 70cm below hip, slightly forward

    ik_solution = leg_kin.leg_ik_3dof(foot_pos, 'left')

    print(f"Leg IK solution: {ik_solution}")
```

### Arm Kinematics for Manipulation

Humanoid arm kinematics enables precise manipulation:

```python
# Arm kinematics for manipulation
class HumanoidArmKinematics:
    def __init__(self):
        self.upper_arm_length = 0.3
        self.forearm_length = 0.3
        self.shoulder_offset = 0.15  # Shoulder lateral offset

    def arm_ik_3dof_spatial(self, target_pose, arm_type='left'):
        """
        Solve 3-DOF arm inverse kinematics in 3D space
        target_pose: {'position': [x, y, z], 'orientation': [qx, qy, qz, qw]}
        """
        px, py, pz = target_pose['position']

        # Adjust for shoulder offset
        if arm_type == 'left':
            py -= self.shoulder_offset
        else:  # right arm
            py += self.shoulder_offset

        # Calculate distance from shoulder to target
        r = math.sqrt(px**2 + py**2)

        # Check reachability
        max_reach = self.upper_arm_length + self.forearm_length
        if r > max_reach:
            # Scale down to reachable position
            scale = max_reach / r
            px *= scale
            py *= scale
            r = max_reach

        # Solve for shoulder azimuth (first joint)
        shoulder_azimuth = math.atan2(py, px)

        # Project onto plane for remaining joints
        d = math.sqrt(px**2 + py**2 + pz**2)

        # Check if target is reachable by adjusting shoulder elevation
        if d > max_reach:
            d = max_reach

        # Solve for shoulder elevation and elbow
        try:
            cos_shoulder = (self.upper_arm_length**2 + d**2 - self.forearm_length**2) / (2 * self.upper_arm_length * d)
            cos_shoulder = max(-1, min(1, cos_shoulder))
            shoulder_elevation = math.acos(cos_shoulder)

            cos_elbow = (self.upper_arm_length**2 + self.forearm_length**2 - d**2) / (2 * self.upper_arm_length * self.forearm_length)
            cos_elbow = max(-1, min(1, cos_elbow))
            elbow_angle = math.pi - math.acos(cos_elbow)

            # Calculate elevation angle from z-axis
            elevation_angle = math.atan2(math.sqrt(px**2 + py**2), pz)

            shoulder_elevation = elevation_angle - shoulder_elevation

        except ValueError:
            # Handle unreachable position
            shoulder_elevation = 0
            elbow_angle = 0

        return {
            'shoulder_azimuth': shoulder_azimuth,
            'shoulder_elevation': shoulder_elevation,
            'elbow': elbow_angle
        }

    def redundant_arm_ik(self, target_pose, arm_type='left', elbow_preference=0.0):
        """
        Solve IK for redundant arm with 7 DOF
        Includes elbow-up/elbow-down preference
        """
        # This would implement a more complex 7-DOF solution
        # For now, extend the 3-DOF solution with redundancy resolution

        base_solution = self.arm_ik_3dof_spatial(target_pose, arm_type)

        # Add redundancy resolution (simplified)
        redundant_solution = [
            base_solution['shoulder_azimuth'],
            base_solution['shoulder_elevation'],
            base_solution['elbow'],
            elbow_preference,  # elbow twist
            0.0,  # wrist 1
            0.0,  # wrist 2
            0.0   # wrist 3
        ]

        return redundant_solution

    def calculate_manipulability(self, joint_angles, arm_type='left'):
        """Calculate manipulability measure for the arm"""
        # Calculate Jacobian
        jacobian = self.calculate_arm_jacobian(joint_angles, arm_type)

        # Calculate manipulability (determinant of J*J^T)
        manipulability = np.sqrt(np.linalg.det(jacobian @ jacobian.T))

        return manipulability

    def calculate_arm_jacobian(self, joint_angles, arm_type):
        """Calculate arm Jacobian matrix"""
        # This would implement the full Jacobian calculation
        # For a 7-DOF arm, this would be 6x7 matrix
        n_joints = len(joint_angles)
        jacobian = np.zeros((6, n_joints))  # 6x7 for 7 DOF arm

        # Simplified Jacobian calculation
        # In practice, this would use detailed kinematic derivations
        for i in range(n_joints):
            # Calculate the effect of joint i on end-effector velocity
            # This is a placeholder implementation
            jacobian[0, i] = 1.0  # Simplified

        return jacobian

    def dual_arm_coordination(self, left_target, right_target):
        """Coordinate both arms for bimanual tasks"""
        left_angles = self.arm_ik_3dof_spatial(left_target, 'left')
        right_angles = self.arm_ik_3dof_spatial(right_target, 'right')

        # Add coordination constraints if needed
        # For example, maintaining relative positions for bimanual tasks

        return {
            'left_arm': left_angles,
            'right_arm': right_angles
        }

    def obstacle_avoidance_ik(self, target_pose, obstacles, arm_type='left'):
        """Solve IK with obstacle avoidance"""
        # This would implement potential field or other obstacle avoidance methods

        # Start with basic IK solution
        base_solution = self.arm_ik_3dof_spatial(target_pose, arm_type)

        # Check for collisions with obstacles
        for obstacle in obstacles:
            if self.check_collision(base_solution, obstacle, arm_type):
                # Modify solution to avoid collision
                base_solution = self.modify_for_collision_avoidance(base_solution, obstacle)

        return base_solution

    def check_collision(self, joint_angles, obstacle, arm_type):
        """Check if arm configuration collides with obstacle"""
        # Calculate link positions and check against obstacle
        # This is a simplified collision check
        return False

    def modify_for_collision_avoidance(self, joint_angles, obstacle):
        """Modify joint angles to avoid collision"""
        # Implement collision avoidance strategy
        modified_angles = joint_angles.copy()
        # Add small adjustments to avoid obstacle
        return modified_angles

# Example usage
def example_arm_kinematics():
    arm_kin = HumanoidArmKinematics()

    # Target for left hand
    target_pose = {
        'position': [0.4, -0.3, 0.2],  # Reach to the side and down
        'orientation': [0, 0, 0, 1]
    }

    ik_solution = arm_kin.arm_ik_3dof_spatial(target_pose, 'left')

    print(f"Arm IK solution: {ik_solution}")
```

## Kinematic Control and Optimization

### Trajectory Generation

Generating smooth trajectories for humanoid motion:

```python
# Trajectory generation for humanoid kinematics
import numpy as np
from scipy.interpolate import CubicSpline
import math

class HumanoidTrajectoryGenerator:
    def __init__(self):
        self.max_velocity = np.array([1.0, 1.0, 1.0, 2.0, 2.0, 2.0])  # rad/s for joints
        self.max_acceleration = np.array([2.0, 2.0, 2.0, 4.0, 4.0, 4.0])  # rad/s²

    def generate_joint_trajectory(self, start_angles, end_angles, duration, method='cubic'):
        """Generate smooth joint trajectory between start and end configurations"""
        if method == 'cubic':
            return self.generate_cubic_trajectory(start_angles, end_angles, duration)
        elif method == 'min_jerk':
            return self.generate_min_jerk_trajectory(start_angles, end_angles, duration)
        else:
            raise ValueError(f"Unknown trajectory method: {method}")

    def generate_cubic_trajectory(self, start_angles, end_angles, duration, num_points=100):
        """Generate cubic polynomial trajectory"""
        start_angles = np.array(start_angles)
        end_angles = np.array(end_angles)

        # Time vector
        t = np.linspace(0, duration, num_points)
        T = duration

        # Cubic polynomial coefficients for each joint
        # q(t) = a0 + a1*t + a2*t^2 + a3*t^3
        # With boundary conditions: q(0)=start, q(T)=end, q'(0)=0, q'(T)=0
        a0 = start_angles
        a1 = np.zeros_like(start_angles)
        a2 = 3 * (end_angles - start_angles) / T**2
        a3 = -2 * (end_angles - start_angles) / T**3

        trajectory = []
        for ti in t:
            qi = a0 + a1*ti + a2*ti**2 + a3*ti**3
            trajectory.append(qi)

        return np.array(trajectory), t

    def generate_min_jerk_trajectory(self, start_angles, end_angles, duration, num_points=100):
        """Generate minimum jerk trajectory"""
        start_angles = np.array(start_angles)
        end_angles = np.array(end_angles)

        t = np.linspace(0, duration, num_points)
        T = duration

        # Minimum jerk trajectory: s = 10*(t/T)^3 - 15*(t/T)^4 + 6*(t/T)^5
        normalized_t = t / T
        blend = 10*normalized_t**3 - 15*normalized_t**4 + 6*normalized_t**5

        # Apply blending to each joint
        trajectory = []
        for i in range(len(start_angles)):
            joint_trajectory = start_angles[i] + blend * (end_angles[i] - start_angles[i])
            trajectory.append(joint_trajectory)

        return np.array(trajectory).T, t

    def generate_cartesian_trajectory(self, start_pose, end_pose, duration, chain, fk_solver, num_points=100):
        """Generate Cartesian trajectory and convert to joint space"""
        # Interpolate Cartesian path
        start_pos = np.array(start_pose['position'])
        end_pos = np.array(end_pose['position'])

        t = np.linspace(0, duration, num_points)

        cartesian_trajectory = []
        for ti in t:
            alpha = ti / duration
            pos = start_pos + alpha * (end_pos - start_pos)

            # Interpolate orientation (simplified)
            target_pose = {
                'position': pos.tolist(),
                'orientation': start_pose['orientation']  # Simplified
            }
            cartesian_trajectory.append(target_pose)

        # Convert to joint space using IK
        ik_solver = HumanoidInverseKinematics()
        joint_trajectory = []

        for pose in cartesian_trajectory:
            ik_result = ik_solver.inverse_kinematics(pose, chain)
            if ik_result['success']:
                joint_trajectory.append(ik_result['joint_angles'])
            else:
                # Use previous valid configuration or default
                if joint_trajectory:
                    joint_trajectory.append(joint_trajectory[-1])
                else:
                    joint_trajectory.append([0.0] * len(ik_solver.chain_configs[chain]['default_angles']))

        return np.array(joint_trajectory), t

    def velocity_smoothing(self, trajectory, max_velocities=None):
        """Apply velocity smoothing to trajectory"""
        if max_velocities is None:
            max_velocities = self.max_velocity

        smoothed_trajectory = trajectory.copy()

        # Apply velocity limiting
        for i in range(1, len(trajectory)):
            dt = 0.01  # Assume 100Hz control rate
            velocity = (trajectory[i] - trajectory[i-1]) / dt

            # Limit velocity
            for j in range(len(velocity)):
                if abs(velocity[j]) > max_velocities[j]:
                    # Scale the change to respect velocity limit
                    scale = max_velocities[j] / abs(velocity[j])
                    smoothed_trajectory[i][j] = smoothed_trajectory[i-1][j] + scale * (trajectory[i][j] - trajectory[i-1][j])

        return smoothed_trajectory

    def acceleration_smoothing(self, trajectory, max_accelerations=None):
        """Apply acceleration smoothing to trajectory"""
        if max_accelerations is None:
            max_accelerations = self.max_acceleration

        smoothed_trajectory = trajectory.copy()

        # Apply acceleration limiting
        for i in range(2, len(trajectory)):
            dt = 0.01  # Assume 100Hz control rate
            acceleration = (trajectory[i] - 2*trajectory[i-1] + trajectory[i-2]) / dt**2

            # Limit acceleration
            for j in range(len(acceleration)):
                if abs(acceleration[j]) > max_accelerations[j]:
                    # Adjust trajectory point to respect acceleration limit
                    scale = max_accelerations[j] / abs(acceleration[j])
                    adjustment = scale * (trajectory[i][j] - 2*trajectory[i-1][j] + trajectory[i-2][j]) - (trajectory[i][j] - 2*trajectory[i-1][j] + trajectory[i-2][j])
                    smoothed_trajectory[i][j] = trajectory[i][j] - adjustment

        return smoothed_trajectory

    def time_optimal_trajectory(self, start_angles, end_angles, max_velocities, max_accelerations):
        """Generate time-optimal trajectory with velocity and acceleration limits"""
        start_angles = np.array(start_angles)
        end_angles = np.array(end_angles)

        # Calculate required motion for each joint
        total_motion = np.abs(end_angles - start_angles)

        # Determine the limiting joint (the one that takes the longest)
        min_times = []
        for i in range(len(start_angles)):
            # Time to accelerate to max velocity: t_acc = v_max / a_max
            # Distance covered during acceleration: d_acc = 0.5 * a_max * t_acc^2
            # For triangular profile (accelerate then decelerate):
            v_max = max_velocities[i]
            a_max = max_accelerations[i]

            # Distance to accelerate and decelerate
            d_acc_dec = v_max**2 / a_max

            if d_acc_dec > total_motion[i]:
                # Triangular profile: accelerate and immediately decelerate
                t_total = 2 * np.sqrt(total_motion[i] / a_max)
            else:
                # Trapezoidal profile: accelerate, constant velocity, decelerate
                t_acc = v_max / a_max
                d_const = total_motion[i] - d_acc_dec
                t_const = d_const / v_max
                t_total = 2 * t_acc + t_const

            min_times.append(t_total)

        # Use the maximum time (limiting joint determines total time)
        total_time = max(min_times)

        return total_time

# Example usage
def example_trajectory_generation():
    traj_gen = HumanoidTrajectoryGenerator()

    # Define start and end joint configurations
    start_config = [0.0, -0.5, 0.0]  # Arm in rest position
    end_config = [0.3, -1.2, 0.5]    # Arm reaching forward

    # Generate trajectory
    trajectory, time_vector = traj_gen.generate_cubic_trajectory(
        start_config, end_config, duration=2.0
    )

    print(f"Generated trajectory with {len(trajectory)} points over {time_vector[-1]} seconds")

    # Apply smoothing
    smoothed_trajectory = traj_gen.velocity_smoothing(trajectory)

    print("Trajectory generation and smoothing completed")
```

### Kinematic Optimization

Optimizing kinematic solutions for humanoid performance:

```python
# Kinematic optimization for humanoid robots
from scipy.optimize import minimize
import numpy as np

class HumanoidKinematicOptimizer:
    def __init__(self):
        self.ik_solver = HumanoidInverseKinematics()
        self.fk_solver = HumanoidForwardKinematics()

    def optimize_posture(self, target_poses, constraints=None):
        """
        Optimize full-body posture to achieve multiple target poses
        target_poses: dict with chain names and desired poses
        constraints: optional constraints on joint angles, balance, etc.
        """
        # Define objective function
        def objective(joint_angles_vector):
            # Reshape joint angles into chain configurations
            chain_angles = self.vector_to_chain_angles(joint_angles_vector)

            total_error = 0

            for chain, target_pose in target_poses.items():
                if chain in chain_angles:
                    # Calculate current pose
                    current_pose = self.fk_solver.calculate_end_effector_pose(
                        chain_angles[chain], chain
                    )

                    # Calculate error
                    pos_error = np.linalg.norm(
                        np.array(target_pose['position']) - current_pose['position']
                    )

                    total_error += pos_error

            # Add joint centering penalty to avoid joint limits
            joint_centering_penalty = self.calculate_joint_centering_penalty(joint_angles_vector)
            total_error += 0.1 * joint_centering_penalty

            return total_error

        # Define constraints
        bounds = self.get_joint_angle_bounds()

        # Initial guess (current configuration or default)
        initial_guess = self.get_default_configuration()

        # Solve optimization problem
        result = minimize(
            objective,
            initial_guess,
            method='L-BFGS-B',
            bounds=bounds,
            options={'maxiter': 1000}
        )

        if result.success:
            optimized_angles = self.vector_to_chain_angles(result.x)
            return {
                'angles': optimized_angles,
                'success': True,
                'error': result.fun,
                'message': 'Optimization successful'
            }
        else:
            return {
                'angles': self.vector_to_chain_angles(initial_guess),
                'success': False,
                'error': float('inf'),
                'message': f'Optimization failed: {result.message}'
            }

    def calculate_joint_centering_penalty(self, joint_angles_vector):
        """Calculate penalty for joint angles far from center of range"""
        penalty = 0
        chain_angles = self.vector_to_chain_angles(joint_angles_vector)

        for chain, angles in chain_angles.items():
            chain_links = self.fk_solver.get_chain_links(chain)
            for i, link_name in enumerate(chain_links):
                if i < len(angles):
                    angle = angles[i]
                    limits = self.fk_solver.joint_limits[link_name]
                    center = (limits[0] + limits[1]) / 2
                    range_size = (limits[1] - limits[0]) / 2
                    deviation = abs(angle - center) / range_size
                    penalty += deviation ** 2

        return penalty

    def get_joint_angle_bounds(self):
        """Get bounds for all joint angles"""
        bounds = []

        # Define bounds for each chain
        chains = ['left_arm', 'right_arm', 'left_leg', 'right_leg']

        for chain in chains:
            chain_links = self.fk_solver.get_chain_links(chain)
            for link_name in chain_links:
                bounds.append(self.fk_solver.joint_limits[link_name])

        return bounds

    def get_default_configuration(self):
        """Get default joint configuration as flattened vector"""
        chain_configs = self.ik_solver.chain_configs
        config_vector = []

        for chain in ['left_arm', 'right_arm', 'left_leg', 'right_leg']:
            if chain in chain_configs:
                config_vector.extend(chain_configs[chain]['default_angles'])

        return np.array(config_vector)

    def vector_to_chain_angles(self, vector):
        """Convert flattened vector to chain-based dictionary"""
        chains = ['left_arm', 'right_arm', 'left_leg', 'right_leg']
        chain_angles = {}

        start_idx = 0
        for chain in chains:
            chain_links = self.fk_solver.get_chain_links(chain)
            end_idx = start_idx + len(chain_links)

            if end_idx <= len(vector):
                chain_angles[chain] = vector[start_idx:end_idx].tolist()
                start_idx = end_idx

        return chain_angles

    def balance_optimized_posture(self, target_poses, com_target=None):
        """
        Optimize posture while maintaining balance
        com_target: desired center of mass position
        """
        def balance_objective(joint_angles_vector):
            # Calculate current COM
            com_current = self.calculate_com(joint_angles_vector)

            # Calculate COM error
            if com_target is not None:
                com_error = np.linalg.norm(np.array(com_target) - np.array(com_current))
            else:
                com_error = 0

            # Calculate pose errors
            chain_angles = self.vector_to_chain_angles(joint_angles_vector)
            pose_error = 0

            for chain, target_pose in target_poses.items():
                if chain in chain_angles:
                    current_pose = self.fk_solver.calculate_end_effector_pose(
                        chain_angles[chain], chain
                    )
                    pos_error = np.linalg.norm(
                        np.array(target_pose['position']) - current_pose['position']
                    )
                    pose_error += pos_error

            # Add balance and pose errors
            total_error = 0.5 * com_error + pose_error

            # Add joint centering penalty
            centering_penalty = self.calculate_joint_centering_penalty(joint_angles_vector)
            total_error += 0.1 * centering_penalty

            return total_error

        # Optimize with balance constraints
        bounds = self.get_joint_angle_bounds()
        initial_guess = self.get_default_configuration()

        result = minimize(
            balance_objective,
            initial_guess,
            method='L-BFGS-B',
            bounds=bounds
        )

        return result

    def calculate_com(self, joint_angles_vector):
        """Calculate center of mass given joint angles (simplified)"""
        # This would implement detailed COM calculation based on link masses and positions
        # For now, return a placeholder
        return [0.0, 0.0, 0.5]  # Approximate COM height

    def redundancy_resolution(self, base_ik_solution, additional_objectives):
        """
        Resolve redundancy in high-DOF solutions
        base_ik_solution: initial IK solution
        additional_objectives: list of additional objectives to optimize
        """
        def redundancy_objective(joint_angles_perturbation):
            # Apply perturbation to base solution
            perturbed_angles = np.array(base_ik_solution) + joint_angles_perturbation

            total_objective = 0

            # Add each additional objective
            for obj_func in additional_objectives:
                total_objective += obj_func(perturbed_angles)

            return total_objective

        # Optimize redundancy with small perturbations
        initial_perturbation = np.zeros(len(base_ik_solution))
        bounds = [(-0.1, 0.1) for _ in base_ik_solution]  # Small perturbations

        result = minimize(
            redundancy_objective,
            initial_perturbation,
            method='L-BFGS-B',
            bounds=bounds
        )

        if result.success:
            optimal_angles = np.array(base_ik_solution) + result.x
            return optimal_angles
        else:
            return base_ik_solution

# Example usage
def example_kinematic_optimization():
    optimizer = HumanoidKinematicOptimizer()

    # Define target poses for both hands
    target_poses = {
        'left_arm': {
            'position': [0.3, -0.4, 0.8],
            'orientation': [0, 0, 0, 1]
        },
        'right_arm': {
            'position': [0.3, 0.4, 0.8],
            'orientation': [0, 0, 0, 1]
        }
    }

    # Optimize full-body posture
    result = optimizer.optimize_posture(target_poses)

    if result['success']:
        print(f"Optimization successful with error: {result['error']}")
        print(f"Optimized angles: {result['angles']}")
    else:
        print(f"Optimization failed: {result['message']}")
```

## Learning Outcomes for Instructors

### Module Learning Outcomes
By the end of this section, students will be able to:
- Implement forward and inverse kinematics for humanoid robots
- Solve kinematic problems for both arms and legs
- Generate smooth trajectories for humanoid motion
- Optimize kinematic solutions for performance and balance

### Assessment Guidelines
- **Knowledge Assessment**: Students explain kinematic principles and mathematical foundations
- **Application Assessment**: Students implement IK/FK solvers for humanoid chains
- **Optimization Assessment**: Students optimize kinematic solutions for specific tasks

### Curriculum Planning Resources
- **Prerequisites**: Understanding of linear algebra, calculus, and basic robotics
- **Duration**: 4-5 hours for complete understanding
- **Instructor Notes**: Provide access to simulation environments for practical exercises

## Summary

**Topic**: Humanoid Kinematics
**Key Concepts**: Forward/Inverse Kinematics, Jacobian Matrices, Trajectory Generation
**Kinematic Elements**: Arm Kinematics, Leg Kinematics, Redundancy Resolution
**Technical Components**: DH Parameters, IK Solvers, Trajectory Planning
**Learning Objectives**: Implement FK/IK, Solve Kinematic Problems, Optimize Solutions
**Target Audience**: Students learning humanoid robot kinematics
**Assessment Methods**: Knowledge, Application, and Optimization assessments
**Duration**: 4-5 hours