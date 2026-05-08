; Workspace
(workspace_declaration
  name: (string) @name) @item

; Named model elements (via variable assignment: api = softwareSystem "API")
(variable_declaration
  name: (identifier) @name) @item

; Inline/anonymous declarations — quoted name
(person_declaration
  name: (string) @name) @item

(software_system_declaration
  name: (string) @name) @item

(container_declaration
  name: (string) @name) @item

(component_declaration
  name: (string) @name) @item

(group_declaration
  name: (string) @name) @item

; Deployment
(deployment_environment_declaration
  name: (string) @name) @item

(deployment_node_declaration
  name: (string) @name) @item

; Views (by key when present)
(system_landscape_view_declaration
  key: (string) @name) @item

(system_context_view_declaration
  key: (string) @name) @item

(container_view_declaration
  key: (string) @name) @item

(component_view_declaration
  key: (string) @name) @item

(dynamic_view_declaration
  key: (string) @name) @item

(deployment_view_declaration
  key: (string) @name) @item

(filtered_view_declaration
  key: (string) @name) @item

(custom_view_declaration
  key: (string) @name) @item

(image_view_declaration
  key: (string) @name) @item

; Styles
(element_declaration
  name: (string) @name) @item

(relationship_declaration
  name: (string) @name) @item
