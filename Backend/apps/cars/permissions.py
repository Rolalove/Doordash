from rest_framework import permissions

class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow owners of a car to edit it.
    """
    
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Write permissions are only allowed to the owner of the car
        return obj.owner == request.user


class IsBusinessOwner(permissions.BasePermission):
    """
    Permission to check if user is a business owner (has cars)
    """
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.cars.exists()