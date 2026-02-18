module.exports = (sequelize, DataTypes) => {
  const AuditLog = sequelize.define('AuditLog', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    opportunity_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'opportunities',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    action: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    old_value: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    new_value: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    changed_by: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  }, {
    tableName: 'audit_logs',
    timestamps: true,
    createdAt: 'changed_at',
    updatedAt: false,
    indexes: [
      {
        fields: ['opportunity_id'],
      },
      {
        fields: ['changed_at'],
      },
    ],
  });

  return AuditLog;
};
