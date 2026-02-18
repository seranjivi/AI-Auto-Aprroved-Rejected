module.exports = (sequelize, DataTypes) => {
  const Opportunity = sequelize.define('Opportunity', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    opportunity_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255],
      },
    },
    win_probability: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false,
      validate: {
        min: 0,
        max: 1,
      },
    },
    pipeline_status: {
      type: DataTypes.ENUM('Prospect', 'Qualified', 'Won', 'Lost'),
      allowNull: false,
    },
    lead_source: {
      type: DataTypes.ENUM('Referral', 'Cold Call', 'Marketing', 'Partner'),
      allowNull: false,
    },
    deal_size: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    triaged: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    sales_poc: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    technical_poc: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    next_steps: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    approval_status: {
      type: DataTypes.ENUM('AUTO_APPROVED', 'AUTO_REJECTED', 'MANUAL_REVIEW'),
      defaultValue: 'MANUAL_REVIEW',
    },
    ai_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    ai_confidence: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      validate: {
        min: 0,
        max: 1,
      },
    },
    approved_by: {
      type: DataTypes.STRING(50),
      allowNull: true,
      validate: {
        isIn: [['AI', 'Manager', null]],
      },
    },
    ai_checked_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }, {
    tableName: 'opportunities',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['pipeline_status'],
      },
      {
        fields: ['approval_status'],
      },
      {
        fields: ['created_at'],
      },
    ],
  });

  return Opportunity;
};
